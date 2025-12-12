import React, { useRef } from 'react';
import { Camera } from 'lucide-react';

interface CameraInputProps {
  onImageSelected: (base64: string) => void;
  buttonLabel?: string;
}

const CameraInput: React.FC<CameraInputProps> = ({ onImageSelected, buttonLabel }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        
        // Create an image to check dimensions and compress
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Resize logic: keep aspect ratio, max dimension 1024px
          // This prevents sending massive payloads (10MB+) from phone cameras
          const MAX_SIZE = 1024;
          if (width > height) {
            if (width > MAX_SIZE) {
              height = Math.round((height * MAX_SIZE) / width);
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width = Math.round((width * MAX_SIZE) / height);
              height = MAX_SIZE;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          
          if (!ctx) {
            // Fallback to original if context fails
            resolve(dataUrl);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          
          // Compress to JPEG with 0.7 quality
          // This typically reduces a 5MB photo to ~200KB
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
          resolve(compressedDataUrl);
        };

        img.onerror = () => {
          // Fallback if image loading fails
          resolve(dataUrl);
        };

        img.src = dataUrl;
      };
      
      reader.onerror = () => {
         // Fallback if file reading fails
         console.error("Failed to read file");
         resolve("");
      };

      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    // Fix: Cast target to any to access files property
    const file = (event.target as any).files?.[0];
    if (file) {
      try {
        const processedImage = await processImage(file);
        // Only trigger callback if we have valid data
        if (processedImage) {
          onImageSelected(processedImage);
        }
      } catch (error) {
        console.error("Error processing image:", error);
      }

      // Reset value to allow selecting same file again if needed
      // Fix: Cast current to any to access value property
      if (fileInputRef.current) (fileInputRef.current as any).value = '';
    }
  };

  return (
    <>
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        id="camera-input"
      />
      <label
        htmlFor="camera-input"
        className="cursor-pointer flex items-center justify-center gap-2 bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 px-8 rounded-full shadow-lg shadow-pink-500/30 transition-all active:scale-95 w-full max-w-xs mx-auto"
      >
        <Camera className="w-6 h-6" />
        <span>{buttonLabel || "Scan Food"}</span>
      </label>
    </>
  );
};

export default CameraInput;