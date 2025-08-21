import React, { useEffect, useRef, useState } from 'react';
import {
  CloudArrowUpIcon,
  DocumentIcon,
  XMarkIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

interface CloudinaryUploadProps {
  onUploadSuccess: (
    fileUrl: string,
    fileName: string,
    fileSize: number
  ) => void;
  onUploadError: (error: string) => void;
  currentFileUrl: string | null;
  onRemoveFile: () => void;
}

declare global {
  interface Window {
    cloudinary: any;
  }
}

// Configuration - Replace these with your Cloudinary settings
const CLOUDINARY_CONFIG = {
  cloudName: 'dhutpknu5', // Your cloud name from .env
  uploadPreset: 'ielts-platform-preset', // Your upload preset from .env
};

const CloudinaryUpload: React.FC<CloudinaryUploadProps> = ({
  onUploadSuccess,
  onUploadError,
  currentFileUrl,
  onRemoveFile,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentFileName, setCurrentFileName] = useState<string>('');
  const [currentFileSize, setCurrentFileSize] = useState<number>(0);
  const cloudinaryRef = useRef<any>(null);
  const widgetRef = useRef<any>(null);

  useEffect(() => {
    // Load Cloudinary script
    if (!window.cloudinary) {
      const script = document.createElement('script');
      script.src = 'https://upload-widget.cloudinary.com/global/all.js';
      script.async = true;
      script.onload = initializeCloudinary;
      document.body.appendChild(script);
    } else {
      initializeCloudinary();
    }

    return () => {
      if (widgetRef.current) {
        widgetRef.current.destroy();
      }
    };
  }, []);

  const initializeCloudinary = () => {
    cloudinaryRef.current = window.cloudinary;

    widgetRef.current = cloudinaryRef.current.createUploadWidget(
      {
        cloudName: CLOUDINARY_CONFIG.cloudName,
        uploadPreset: CLOUDINARY_CONFIG.uploadPreset,
        multiple: false,
        resourceType: 'raw', // For PDF files
        clientAllowedFormats: ['pdf'],
        maxFileSize: 50000000, // 50MB
        maxFiles: 1,
        folder: 'esg-reports', // Folder trong Cloudinary
        sources: ['local'],
        cropping: false,
        theme: 'minimal',
        styles: {
          palette: {
            window: '#FFFFFF',
            windowBorder: '#E5E7EB',
            tabIcon: '#EF4444',
            menuIcons: '#6B7280',
            textDark: '#111827',
            textLight: '#FFFFFF',
            link: '#EF4444',
            action: '#EF4444',
            inactiveTabIcon: '#9CA3AF',
            error: '#DC2626',
            inProgress: '#3B82F6',
            complete: '#10B981',
            sourceBg: '#F9FAFB',
          },
        },
        text: {
          en: {
            or: 'hoặc',
            browse: 'Chọn file từ máy tính',
            drop_files_here: 'Kéo thả file PDF vào đây',
            supported_formats: 'Chỉ chấp nhận file PDF, tối đa 50MB',
            upload_complete: 'Tải lên thành công!',
            upload_failed: 'Tải lên thất bại',
            retry: 'Thử lại',
            cancel: 'Hủy',
            done: 'Hoàn thành',
          },
        },
      },
      (error: any, result: any) => {
        if (!error && result && result.event === 'success') {
          console.log('Upload success:', result.info);
          setIsUploading(false);
          setUploadProgress(100);
          setCurrentFileName(result.info.original_filename + '.pdf');
          setCurrentFileSize(result.info.bytes);
          onUploadSuccess(
            result.info.secure_url,
            result.info.original_filename + '.pdf',
            result.info.bytes
          );
        }

        if (error) {
          console.error('Upload error:', error);
          setIsUploading(false);
          onUploadError(error.message || 'Có lỗi xảy ra khi tải lên file');
        }

        if (result && result.event === 'upload-added') {
          setIsUploading(true);
          setUploadProgress(0);
        }

        if (result && result.event === 'progress') {
          setUploadProgress(Math.round(result.info.progress || 0));
        }
      }
    );
  };

  const openUploadWidget = () => {
    if (widgetRef.current) {
      widgetRef.current.open();
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleRemoveFile = () => {
    setCurrentFileName('');
    setCurrentFileSize(0);
    setUploadProgress(0);
    onRemoveFile();
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {!currentFileUrl && !isUploading && (
        <div
          onClick={openUploadWidget}
          className="relative border-2 border-dashed border-gray-300 hover:border-red-400 rounded-2xl p-8 text-center transition-all duration-300 cursor-pointer hover:bg-red-50"
        >
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
              <CloudArrowUpIcon className="w-8 h-8 text-gray-400" />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Tải lên báo cáo PDF
              </h3>
              <p className="text-gray-500 mb-4">
                Click để chọn file hoặc kéo thả file vào đây
              </p>

              <div className="inline-flex items-center space-x-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">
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
              <p className="font-medium text-gray-900 mb-2">Đang tải lên...</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {uploadProgress}% hoàn thành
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
                  📁 Lưu trữ an toàn trên Cloudinary
                </p>
              </div>
            </div>

            <button
              onClick={handleRemoveFile}
              className="p-2 text-green-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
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
            <span>Định dạng: PDF</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
            <span>Dung lượng: Tối đa 50MB</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
            <span>Nội dung: Báo cáo ESG/Bền vững</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
            <span>Năm: 2022-2024</span>
          </div>
        </div>
      </div>

      {/* Cloudinary Info */}
      <div className="bg-blue-50 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-white text-xs">☁️</span>
          </div>
          <div>
            <h4 className="font-medium text-blue-900 mb-1">
              Cloudinary Storage
            </h4>
            <p className="text-sm text-blue-700">
              File được upload an toàn lên Cloudinary với mã hóa HTTPS. Dữ liệu
              được bảo vệ và chỉ sử dụng cho mục đích phân tích ESG.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloudinaryUpload;
