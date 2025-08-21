import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  ArrowRightIcon,
  SparklesIcon,
  TrophyIcon,
} from '@heroicons/react/24/outline';
// 🔥 UPDATED: Use real ESG analysis service instead of mock
import { esgAnalysisService } from '../../service/esg-analysis.service';
import CloundinaryUpload from './CloundinaryUpload';

interface FormData {
  companyName: string;
  title: string;
  year: number;
  description: string;
  fileUrl: string | null;
  fileName: string;
  fileSize: number;
}

interface ESGResult {
  overall: number;
  environmental: number;
  social: number;
  governance: number;
  confidence: number;
  submissionId: string;
  cluster?: string;
  metadata?: any;
  metrics?: any;
}

const SubmissionForm: React.FC = () => {
  const formRef = useRef<HTMLDivElement>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [esgResult, setEsgResult] = useState<ESGResult | null>(null);
  const [evaluationProgress, setEvaluationProgress] = useState({
    stage: 'preparing',
    message: 'Đang chuẩn bị...',
    progress: 0,
  });

  const [formData, setFormData] = useState<FormData>({
    companyName: '',
    title: '',
    year: new Date().getFullYear(),
    description: '',
    fileUrl: null,
    fileName: '',
    fileSize: 0,
  });

  const steps = [
    { id: 1, title: 'Thông tin báo cáo', description: 'Nhập thông tin cơ bản' },
    { id: 2, title: 'Tải lên file', description: 'Upload file PDF' },
    {
      id: 3,
      title: 'Xem trước & đánh giá',
      description: 'Xác nhận và phân tích',
    },
  ];

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 3 }, (_, i) => currentYear - i);

  useEffect(() => {
    if (formRef.current) {
      gsap.fromTo(
        formRef.current.children,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
        }
      );
    }
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'year' ? parseInt(value) : value,
    }));
  };

  const handleFileUpload = (
    fileUrl: string,
    fileName: string,
    fileSize: number
  ) => {
    setFormData((prev) => ({
      ...prev,
      fileUrl,
      fileName,
      fileSize,
    }));
  };

  const handleFileRemove = () => {
    setFormData((prev) => ({
      ...prev,
      fileUrl: null,
      fileName: '',
      fileSize: 0,
    }));
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // 🔥 UPDATED: Use real ESG analysis service
  const handleSubmitAndEvaluate = async () => {
    setIsEvaluating(true);
    setEvaluationProgress({
      stage: 'preparing',
      message: 'Đang chuẩn bị phân tích...',
      progress: 5,
    });

    try {
      console.log('🚀 Starting complete ESG analysis flow...');

      // Check if AI service is available
      setEvaluationProgress({
        stage: 'checking',
        message: 'Kiểm tra dịch vụ AI...',
        progress: 10,
      });

      const healthStatus = await esgAnalysisService.getAnalysisStatus();

      if (!healthStatus.available) {
        throw new Error('Dịch vụ AI không khả dụng. Vui lòng thử lại sau.');
      }

      if (!healthStatus.modelsLoaded) {
        throw new Error('Mô hình AI đang tải. Vui lòng thử lại sau vài phút.');
      }

      // Start the complete analysis flow
      setEvaluationProgress({
        stage: 'analyzing',
        message: 'Đang phân tích báo cáo với AI...',
        progress: 25,
      });

      const result = await esgAnalysisService.createSubmissionWithAnalysis({
        companyName: formData.companyName,
        title: formData.title,
        year: formData.year,
        description: formData.description,
        fileUrl: formData.fileUrl!,
        fileName: formData.fileName,
        fileSize: formData.fileSize,
      });

      setEvaluationProgress({
        stage: 'saving',
        message: 'Lưu kết quả vào database...',
        progress: 80,
      });

      console.log('✅ Complete ESG analysis finished:', result);

      // Convert API response to frontend format
      const frontendResult = esgAnalysisService.convertToFrontendFormat(
        result.esgAnalysis
      );

      setEvaluationProgress({
        stage: 'completed',
        message: 'Hoàn thành!',
        progress: 100,
      });

      // Set final result
      setEsgResult({
        ...frontendResult,
        submissionId: result.submissionId,
      });

      setIsCompleted(true);

      // Show success animation
      setTimeout(() => {
        gsap.fromTo(
          '.result-animation',
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.7)' }
        );
      }, 500);
    } catch (error: any) {
      console.error('❌ Complete ESG analysis failed:', error);

      let errorMessage = 'Có lỗi xảy ra khi phân tích báo cáo.';

      if (error.message.includes('AI API is not available')) {
        errorMessage =
          'Dịch vụ AI không khả dụng. Vui lòng thử lại sau vài phút.';
      } else if (error.message.includes('models are not loaded')) {
        errorMessage = 'Mô hình AI đang tải. Vui lòng thử lại sau 2-3 phút.';
      } else if (error.message.includes('Invalid file URL')) {
        errorMessage = 'URL file không hợp lệ. Vui lòng tải lại file.';
      } else if (error.message.includes('Company')) {
        errorMessage = `Lỗi tạo công ty: ${error.message}`;
      } else if (error.message.includes('Database')) {
        errorMessage = 'Lỗi database. Vui lòng liên hệ hỗ trợ.';
      } else {
        errorMessage = error.message || errorMessage;
      }

      alert(errorMessage);

      // Reset progress
      setEvaluationProgress({
        stage: 'error',
        message: 'Có lỗi xảy ra',
        progress: 0,
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return (
          formData.companyName.trim() !== '' &&
          formData.title.trim() !== '' &&
          formData.year > 0
        );
      case 2:
        return formData.fileUrl !== null;
      case 3:
        return true;
      default:
        return false;
    }
  };

  const resetForm = () => {
    setIsCompleted(false);
    setCurrentStep(1);
    setEsgResult(null);
    setEvaluationProgress({
      stage: 'preparing',
      message: 'Đang chuẩn bị...',
      progress: 0,
    });
    setFormData({
      companyName: '',
      title: '',
      year: new Date().getFullYear(),
      description: '',
      fileUrl: null,
      fileName: '',
      fileSize: 0,
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 60) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Xuất sắc';
    if (score >= 60) return 'Tốt';
    if (score >= 40) return 'Khá';
    return 'Cần cải thiện';
  };

  // Show evaluation progress during analysis
  if (isEvaluating) {
    return (
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mx-auto">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
          </div>

          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Đang phân tích ESG với AI
            </h3>
            <p className="text-gray-600 mb-4">{evaluationProgress.message}</p>
          </div>

          {/* Progress Bar */}
          <div className="w-full max-w-md mx-auto">
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${evaluationProgress.progress}%` }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {evaluationProgress.progress}% hoàn thành
            </p>
          </div>

          {/* Stage Information */}
          <div className="bg-blue-50 rounded-xl p-4 max-w-md mx-auto">
            <div className="space-y-2 text-sm text-blue-700">
              <p>🤖 AI đang phân tích nội dung báo cáo</p>
              <p>📊 Tính toán điểm ESG cho từng tiêu chí</p>
              <p>💾 Lưu kết quả vào hệ thống</p>
              <p>⚡ Thời gian dự kiến: 30-60 giây</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isCompleted && esgResult) {
    return (
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <div className="result-animation space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <TrophyIcon className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Đánh giá ESG hoàn thành!
            </h3>
            <p className="text-gray-600 mb-4">
              Báo cáo của <strong>{formData.companyName}</strong> đã được phân
              tích thành công bằng AI
            </p>
            <div className="flex items-center justify-center space-x-4 text-sm">
              <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full">
                <SparklesIcon className="w-4 h-4" />
                <span>
                  Độ tin cậy: {Math.round(esgResult.confidence * 100)}%
                </span>
              </div>
              {esgResult.cluster && (
                <div className="inline-flex items-center space-x-2 bg-purple-50 text-purple-700 px-4 py-2 rounded-full">
                  <span>🏷️ {esgResult.cluster}</span>
                </div>
              )}
            </div>
          </div>

          {/* ESG Scores */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Overall Score */}
            <div
              className={`border-2 rounded-2xl p-6 text-center ${getScoreColor(
                esgResult.overall
              )}`}
            >
              <h4 className="font-semibold mb-2">Tổng điểm ESG</h4>
              <div className="text-3xl font-bold mb-2">{esgResult.overall}</div>
              <div className="text-sm font-medium">
                {getScoreLabel(esgResult.overall)}
              </div>
            </div>

            {/* Environmental */}
            <div className="border border-green-200 bg-green-50 rounded-2xl p-6 text-center">
              <h4 className="font-semibold text-green-800 mb-2">
                Môi trường (E)
              </h4>
              <div className="text-2xl font-bold text-green-600 mb-2">
                {esgResult.environmental}
              </div>
              <div className="w-full bg-green-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${esgResult.environmental}%` }}
                />
              </div>
            </div>

            {/* Social */}
            <div className="border border-blue-200 bg-blue-50 rounded-2xl p-6 text-center">
              <h4 className="font-semibold text-blue-800 mb-2">Xã hội (S)</h4>
              <div className="text-2xl font-bold text-blue-600 mb-2">
                {esgResult.social}
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${esgResult.social}%` }}
                />
              </div>
            </div>

            {/* Governance */}
            <div className="border border-purple-200 bg-purple-50 rounded-2xl p-6 text-center">
              <h4 className="font-semibold text-purple-800 mb-2">
                Quản trị (G)
              </h4>
              <div className="text-2xl font-bold text-purple-600 mb-2">
                {esgResult.governance}
              </div>
              <div className="w-full bg-purple-200 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${esgResult.governance}%` }}
                />
              </div>
            </div>
          </div>

          {/* Report Details */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 mb-4">
              Chi tiết báo cáo
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Mã đánh giá:</span>
                <span className="ml-2 font-mono font-medium">
                  {esgResult.submissionId}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Thời gian:</span>
                <span className="ml-2 font-medium">
                  {new Date().toLocaleString('vi-VN')}
                </span>
              </div>
              <div>
                <span className="text-gray-500">File:</span>
                <span className="ml-2 font-medium">{formData.fileName}</span>
              </div>
              <div>
                <span className="text-gray-500">Năm báo cáo:</span>
                <span className="ml-2 font-medium">{formData.year}</span>
              </div>
            </div>
          </div>

          {/* Analysis Metadata */}
          {esgResult.metrics && (
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">
                🤖 Thông tin phân tích AI
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-blue-700">
                <div>
                  <span className="text-blue-500">Tổng câu:</span>
                  <span className="ml-1 font-medium">
                    {esgResult.metrics.total_sentences}
                  </span>
                </div>
                <div>
                  <span className="text-blue-500">Đề cập ESG:</span>
                  <span className="ml-1 font-medium">
                    {esgResult.metrics.total_esg_mentions}
                  </span>
                </div>
                <div>
                  <span className="text-blue-500">Môi trường:</span>
                  <span className="ml-1 font-medium">
                    {esgResult.metrics.total_environmental_mentions}
                  </span>
                </div>
                <div>
                  <span className="text-blue-500">Xã hội:</span>
                  <span className="ml-1 font-medium">
                    {esgResult.metrics.total_social_mentions}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={resetForm}
              className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300"
            >
              Đánh giá báo cáo khác
            </button>
            <button
              onClick={() => window.print()}
              className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-colors duration-300"
            >
              In kết quả
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={formRef}
      className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
    >
      {/* Progress Steps */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div
                className={`flex items-center space-x-3 ${
                  currentStep >= step.id ? 'text-red-600' : 'text-gray-400'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    currentStep >= step.id
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {step.id}
                </div>
                <div className="hidden sm:block">
                  <p className="font-medium text-sm">{step.title}</p>
                  <p className="text-xs">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-px mx-4 ${
                    currentStep > step.id ? 'bg-red-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <div className="p-6">
        {/* Step 1: Report Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Thông tin báo cáo
              </h3>
              <p className="text-gray-600">
                Nhập thông tin cơ bản về báo cáo ESG cần đánh giá
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên doanh nghiệp *
                </label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  placeholder="VD: Công ty TNHH ABC"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tiêu đề báo cáo *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="VD: Báo cáo phát triển bền vững 2023"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Năm báo cáo *
                  </label>
                  <select
                    name="year"
                    value={formData.year}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  >
                    {yearOptions.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả (tùy chọn)
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Mô tả ngắn gọn về nội dung báo cáo..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: File Upload */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Tải lên báo cáo
              </h3>
              <p className="text-gray-600">
                Upload file PDF để hệ thống AI phân tích và đánh giá ESG ngay
                lập tức
              </p>
            </div>

            <CloundinaryUpload
              onUploadSuccess={handleFileUpload}
              onUploadError={(error) => console.error('Upload error:', error)}
              currentFileUrl={formData.fileUrl}
              onRemoveFile={handleFileRemove}
            />
          </div>
        )}

        {/* Step 3: Preview & Submit */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Xem trước và đánh giá
              </h3>
              <p className="text-gray-600">
                Kiểm tra thông tin và bấm đánh giá để nhận kết quả ESG từ AI
              </p>
            </div>

            {/* Preview */}
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-semibold text-gray-900 mb-3">
                  Thông tin báo cáo
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Doanh nghiệp:</span>
                    <span className="ml-2 font-medium">
                      {formData.companyName}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Tiêu đề:</span>
                    <span className="ml-2 font-medium">{formData.title}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Năm:</span>
                    <span className="ml-2 font-medium">{formData.year}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">File:</span>
                    <span className="ml-2 font-medium">
                      {formData.fileName}
                    </span>
                  </div>
                </div>
                {formData.description && (
                  <div className="mt-3 text-sm">
                    <span className="text-gray-500">Mô tả:</span>
                    <p className="mt-1 text-gray-700">{formData.description}</p>
                  </div>
                )}
              </div>

              <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                <h4 className="font-semibold text-green-900 mb-2">
                  🚀 Đánh giá AI thực tế
                </h4>
                <p className="text-sm text-green-700 mb-2">
                  Hệ thống sẽ kết nối với AI để phân tích báo cáo thực tế và tạo
                  record trong database:
                </p>
                <ul className="text-xs text-green-600 space-y-1">
                  <li>✅ Tạo Company record (nếu chưa có)</li>
                  <li>✅ Tạo Report Submission record</li>
                  <li>✅ Phân tích PDF bằng AI</li>
                  <li>✅ Tạo AI Evaluation record</li>
                  <li>✅ Tạo ESG Score record</li>
                  <li>✅ Tạo Evaluation Metrics record</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-100">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
              currentStep === 1
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-700 hover:text-red-600 hover:bg-red-50'
            }`}
          >
            ← Quay lại
          </button>

          {currentStep < 3 ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className={`inline-flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                canProceed()
                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:shadow-lg transform hover:scale-105'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <span>Tiếp tục</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmitAndEvaluate}
              disabled={isEvaluating || !canProceed()}
              className={`inline-flex items-center space-x-2 px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${
                isEvaluating
                  ? 'bg-blue-400 text-white cursor-wait'
                  : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:shadow-lg transform hover:scale-105'
              }`}
            >
              {isEvaluating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Đang đánh giá...</span>
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5" />
                  <span>Đánh giá với AI</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubmissionForm;
