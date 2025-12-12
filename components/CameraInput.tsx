import React, { useRef } from 'react';
import { Camera } from 'lucide-react';

interface CameraInputProps {
  onImageSelected: (base64: string) => void;
  buttonLabel?: string;
}

const CameraInput: React.FC<CameraInputProps> = ({ onImageSelected, buttonLabel }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Fix: Cast target to any to access files property
    const file = (event.target as any).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        onImageSelected(result);
        // Reset value to allow selecting same file again if needed
        // Fix: Cast current to any to access value property
        if (fileInputRef.current) (fileInputRef.current as any).value = '';
      };
      reader.readAsDataURL(file);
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