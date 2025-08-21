import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  CloudArrowUpIcon,
  DocumentIcon,
  XMarkIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

interface SupabaseUploadProps {
  onUploadSuccess: (
    fileUrl: string,
    fileName: string,
    fileSize: number
  ) => void;
  onUploadError: (error: string) => void;
  currentFileUrl: string | null;
  onRemoveFile: () => void;
}

// Supabase configuration - thay bằng thông tin của bạn
const supabaseUrl = 'https://zgdfocylxohjjvzhicvj.supabase.co';
const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpnZGZvY3lseG9oamp2emhpY3ZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk5NDkxNTksImV4cCI6MjA2NTUyNTE1OX0.fP3uKKGYbW3UHpZDNIq-cVX-5J5jnXndWJgqLTtjD4U';

const supabase = createClient(supabaseUrl, supabaseKey);
const BUCKET_NAME = 'esg-reports';

const SupabaseUpload: React.FC<SupabaseUploadProps> = ({
  onUploadSuccess,
  onUploadError,
  currentFileUrl,
  onRemoveFile,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentFileName, setCurrentFileName] = useState<string>('');
  const [currentFileSize, setCurrentFileSize] = useState<number>(0);
  const [dragActive, setDragActive] = useState(false);
  const [bucketReady, setBucketReady] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Kiểm tra bucket có tồn tại không (không tạo mới)
  useEffect(() => {
    const checkBucketExists = async () => {
      try {
        setConnectionError(null);

        // Test connection bằng cách thử list files
        const { data, error } = await supabase.storage
          .from(BUCKET_NAME)
          .list('', { limit: 1 });

        if (error) {
          console.error('Bucket check error:', error);

          if (error.message.includes('The resource was not found')) {
            setConnectionError(
              `Bucket "${BUCKET_NAME}" chưa được tạo. Vui lòng tạo bucket trong Supabase Dashboard.`
            );
          } else if (error.message.includes('row-level security')) {
            setConnectionError(
              'Lỗi RLS: Vui lòng cấu hình Row Level Security policies cho storage.'
            );
          } else {
            setConnectionError(`Lỗi storage: ${error.message}`);
          }
          return;
        }

        setBucketReady(true);
        console.log('✅ Bucket ready for uploads');
      } catch (error: any) {
        console.error('Connection error:', error);
        setConnectionError('Không thể kết nối đến Supabase Storage');
      }
    };

    checkBucketExists();
  }, []);

  const validateFile = (file: File): string | null => {
    // Kiểm tra file type
    if (file.type !== 'application/pdf') {
      return 'Chỉ chấp nhận file PDF';
    }

    // Kiểm tra file size (50MB = 50 * 1024 * 1024 bytes)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      return `File quá lớn. Tối đa ${Math.round(maxSize / (1024 * 1024))}MB`;
    }

    // Kiểm tra file name
    if (file.name.length > 100) {
      return 'Tên file quá dài (tối đa 100 ký tự)';
    }

    return null;
  };

  const generateFileName = (file: File): string => {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 8);

    // Sanitize filename - loại bỏ ký tự đặc biệt
    const sanitizedName = file.name
      .replace(/[^a-zA-Z0-9.\-_]/g, '_')
      .replace(/_{2,}/g, '_')
      .substring(0, 50); // Giới hạn độ dài

    return `uploads/${timestamp}_${randomId}_${sanitizedName}`;
  };

  const uploadFile = async (file: File) => {
    if (!bucketReady) {
      onUploadError('Storage chưa sẵn sàng. Vui lòng thử lại.');
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);

      const fileName = generateFileName(file);

      console.log('📤 Starting upload:', {
        fileName,
        fileSize: file.size,
        fileType: file.type,
      });

      // Simulate progress cho UX tốt hơn
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 5, 85));
      }, 100);

      // Upload file với metadata đầy đủ
      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false, // Không ghi đè file cũ
          metadata: {
            'uploaded-by': 'esg-dashboard',
            'upload-date': new Date().toISOString(),
            'original-name': file.name,
            'file-size': file.size.toString(),
            'content-type': file.type,
          },
        });

      clearInterval(progressInterval);
      setUploadProgress(95);

      if (error) {
        console.error('❌ Upload error:', error);

        // Xử lý các loại lỗi cụ thể
        if (error.message.includes('row-level security')) {
          throw new Error(
            'Lỗi bảo mật: Không có quyền upload. Vui lòng kiểm tra RLS policies.'
          );
        } else if (error.message.includes('already exists')) {
          throw new Error(
            'File đã tồn tại. Vui lòng đổi tên file hoặc thử lại.'
          );
        } else if (error.message.includes('size')) {
          throw new Error('File quá lớn. Vui lòng chọn file nhỏ hơn 50MB.');
        } else if (error.message.includes('mime')) {
          throw new Error(
            'Định dạng file không được hỗ trợ. Chỉ chấp nhận PDF.'
          );
        } else {
          throw new Error(`Lỗi upload: ${error.message}`);
        }
      }

      // Lấy public URL
      const { data: urlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(fileName);

      if (!urlData?.publicUrl) {
        throw new Error('Không thể tạo URL công khai cho file');
      }

      setUploadProgress(100);

      console.log('✅ Upload successful:', {
        path: data?.path,
        url: urlData.publicUrl,
      });

      // Cập nhật state
      setCurrentFileName(file.name);
      setCurrentFileSize(file.size);

      // Callback thành công
      onUploadSuccess(urlData.publicUrl, file.name, file.size);
    } catch (error: any) {
      console.error('💥 Upload failed:', error);
      onUploadError(error.message || 'Có lỗi xảy ra khi tải lên file');
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const handleFileSelect = async (file: File) => {
    // Validate file trước khi upload
    const validationError = validateFile(file);
    if (validationError) {
      onUploadError(validationError);
      return;
    }

    await uploadFile(file);
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // Reset input để có thể chọn cùng file lại
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);

    const file = event.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleRemoveFile = async () => {
    // Thử xóa file khỏi storage nếu có thể
    if (currentFileUrl && bucketReady) {
      try {
        // Extract file path từ URL
        const urlParts = currentFileUrl.split('/');
        const fileName = urlParts[urlParts.length - 1];
        const filePath = `uploads/${fileName}`;

        const { error } = await supabase.storage
          .from(BUCKET_NAME)
          .remove([filePath]);

        if (error) {
          console.warn('Could not delete file from storage:', error);
        } else {
          console.log('✅ File deleted from storage');
        }
      } catch (error) {
        console.warn('Error deleting file:', error);
      }
    }

    // Reset state
    setCurrentFileName('');
    setCurrentFileSize(0);
    setUploadProgress(0);
    onRemoveFile();
  };

  // Retry connection
  const retryConnection = () => {
    setBucketReady(false);
    setConnectionError(null);
    // Trigger useEffect again
    window.location.reload();
  };

  return (
    <div className="space-y-4">
      {/* Connection Error */}
      {connectionError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start space-x-3">
            <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs">⚠️</span>
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-red-900 mb-1">
                Lỗi kết nối Storage
              </h4>
              <p className="text-sm text-red-700 mb-3">{connectionError}</p>
              <div className="space-y-2 text-xs text-red-600">
                <p>
                  🔧 <strong>Cách khắc phục:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Tạo bucket "{BUCKET_NAME}" trong Supabase Dashboard</li>
                  <li>Cấu hình RLS policies cho storage.objects</li>
                  <li>Đảm bảo bucket được set public</li>
                </ul>
              </div>
              <button
                onClick={retryConnection}
                className="mt-3 px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200 transition-colors"
              >
                Thử lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Area */}
      {!currentFileUrl && !isUploading && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
            !bucketReady || connectionError
              ? 'opacity-50 cursor-not-allowed border-gray-200 bg-gray-50'
              : dragActive
              ? 'border-red-400 bg-red-50 cursor-pointer'
              : 'border-gray-300 hover:border-red-400 hover:bg-red-50 cursor-pointer'
          }`}
        >
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileInput}
            disabled={!bucketReady || !!connectionError}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          />

          <div className="space-y-4">
            <div
              className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
                bucketReady ? 'bg-gray-100' : 'bg-red-100'
              }`}
            >
              <CloudArrowUpIcon
                className={`w-8 h-8 ${
                  bucketReady ? 'text-gray-400' : 'text-red-400'
                }`}
              />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Tải lên báo cáo PDF
              </h3>
              <p className="text-gray-500 mb-4">
                {bucketReady
                  ? 'Click để chọn file hoặc kéo thả file vào đây'
                  : connectionError
                  ? 'Storage chưa sẵn sàng - vui lòng khắc phục lỗi ở trên'
                  : 'Đang kiểm tra kết nối storage...'}
              </p>

              <div
                className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-sm ${
                  bucketReady
                    ? 'bg-red-50 text-red-600'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                <DocumentIcon className="w-4 h-4" />
                <span>PDF, tối đa 50MB</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Progress */}
      {isUploading && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <DocumentIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-900 mb-2">
                Đang tải lên Supabase Storage...
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-sm text-gray-500">
                {uploadProgress}% hoàn thành
                {uploadProgress > 85 && ' - Đang hoàn tất...'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Uploaded File */}
      {currentFileUrl && !isUploading && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircleIcon className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h4 className="font-medium text-green-900">
                  {currentFileName || 'report.pdf'}
                </h4>
                <p className="text-sm text-green-700">
                  {formatFileSize(currentFileSize)} • Tải lên thành công
                </p>
                <p className="text-xs text-green-600 mt-1">
                  📁 Lưu trữ an toàn trên Supabase Storage
                </p>
                {/* URL preview cho debugging (chỉ hiện trong dev) */}
                {process.env.NODE_ENV === 'development' && (
                  <details className="mt-2">
                    <summary className="text-xs text-gray-500 cursor-pointer">
                      🔗 URL Debug
                    </summary>
                    <p className="text-xs text-gray-400 mt-1 break-all font-mono">
                      {currentFileUrl}
                    </p>
                  </details>
                )}
              </div>
            </div>

            <button
              onClick={handleRemoveFile}
              className="p-2 text-green-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
              title="Xóa file"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* File Requirements */}
      <div className="bg-gray-50 rounded-xl p-4">
        <h4 className="font-medium text-gray-900 mb-3">
          Yêu cầu file báo cáo:
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
            <span>Định dạng: PDF duy nhất</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
            <span>Dung lượng: Tối đa 50MB</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
            <span>Nội dung: Báo cáo ESG/Phát triển bền vững</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
            <span>Thời gian: Năm 2022-2024</span>
          </div>
        </div>
      </div>

      {/* Supabase Storage Info */}
      <div className="bg-blue-50 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-white text-xs">☁️</span>
          </div>
          <div>
            <h4 className="font-medium text-blue-900 mb-1 flex items-center space-x-2">
              <span>Supabase Storage</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  bucketReady
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {bucketReady ? '✅ Ready' : '❌ Not Ready'}
              </span>
            </h4>
            <p className="text-sm text-blue-700 mb-2">
              File được upload an toàn với Row Level Security (RLS). Dữ liệu
              được bảo vệ và chỉ sử dụng cho mục đích phân tích ESG.
            </p>
            <div className="text-xs text-blue-600 space-y-1">
              <p>
                🪣 Bucket:{' '}
                <code className="bg-blue-100 px-1 rounded">{BUCKET_NAME}</code>
              </p>
              <p>🔐 RLS: Row Level Security enabled</p>
              <p>🌐 Access: Public read, authenticated upload</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupabaseUpload;
