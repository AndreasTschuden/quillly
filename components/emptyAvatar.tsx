/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { useFileUpload } from '@/components/ui/file-upload';
import {
  Alert,
  AlertContent,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from '@/components/ui/alert-1';
import { Button } from '@/components/ui/button-1';
import { TriangleAlert, User, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FileWithPreview } from '@/types';

function formatBytes(bytes: number): string {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(2))} ${sizes[i]}`;
}

export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);

  const copy = async (text: string) => {
    if (!navigator?.clipboard) return false;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return true;
    } catch (error) {
      console.error('Failed to copy:', error);
      setCopied(false);
      return false;
    }
  };

  return { copy, copied };
}

interface AvatarUploadProps {
  maxSize?: number;
  className?: string;
  onFileChange?: (file: FileWithPreview | null) => void;
  defaultAvatar?: string;
  setProfilePicture: (file: File | null) => void,
  picture: string,
  showAvatarRemove: [boolean, Dispatch<SetStateAction<boolean>>]
}
export default function  AvatarUpload({
  maxSize = 10 * 1024 * 1024, // 10MB
  className,
  onFileChange,
  defaultAvatar,
  setProfilePicture,
  picture,
  showAvatarRemove
}: AvatarUploadProps) {

  const [previewUrl, setpreviewUrl] = useState<unknown>();
  const [currentFile, setcurrentFile] = useState<string>();
  const [showRemove,setShowRemove] = showAvatarRemove
  useEffect(()=>{  
    
  const fetchPic = async () => {
    const response = await fetch(picture);
    const blob = await response.blob();
  setcurrentFile((picture=="") ? files[0] : blob);
  setpreviewUrl((picture=="") ? currentFile?.preview || defaultAvatar : picture);
  if(picture!=""){
    setShowRemove(false)
  }
  }

  fetchPic();

 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [])

  const [
    { files, isDragging, errors },
    { openFileDialog, getInputProps },
  ] = useFileUpload({
  maxFiles: 1,
  maxSize,
  accept: 'image/*',
  multiple: false,
      onFilesChange: async (files) => {
  onFileChange?.(files[0] || null);
  setTimeout(() => {setpreviewUrl(files[0]?.preview);}, 10)
  setTimeout(() => {setShowRemove(true)}, 10)
  setTimeout(() => {setProfilePicture(files[0] || null)}, 10)
    },
  });

  const handleRemove = () => {
      setpreviewUrl(picture)
      setShowRemove(false);
      setTimeout(() => {setProfilePicture(null)}, 100)
  };

  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      {/* Avatar Preview */}
      <div className="relative">
        <div
          className={cn(
            'group/avatar relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border border-dashed transition-colors',
            isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-muted-foreground/20',
            previewUrl && 'border-solid',
          )}
          onClick={openFileDialog}
        >
          <input {...getInputProps()} className="sr-only" />
          {previewUrl ? (
            <img src={previewUrl} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <User className="size-6 text-muted-foreground" />
            </div>
          )}
        </div>
        {/* Remove Button - only show when file is uploaded */}
        {
          showRemove && (
          <Button
            size="icon"
            variant="outline"
            onClick={handleRemove}
            className="size-6 absolute end-0 top-0 rounded-full"
            aria-label="Remove avatar"
          >
            <X className="size-3.5" />
          </Button>
        )}
      </div>
      {/* Upload Instructions */}
      <div className="text-center space-y-0.5">
        <p className="text-sm font-medium">{'change avatar'}</p>
        <p className="text-xs text-muted-foreground">PNG, JPG up to {formatBytes(maxSize)}</p>
      </div>
      {/* Error Messages */}
      {errors.length > 0 && (
        <Alert variant="destructive" appearance="light" className="mt-5">
          <AlertIcon>
            <TriangleAlert />
          </AlertIcon>
          <AlertContent>
            <AlertTitle>File upload error(s)</AlertTitle>
            <AlertDescription>
              {errors.map((error, index) => (
                <p key={index} className="last:mb-0">
                  {error}
                </p>
              ))}
            </AlertDescription>
          </AlertContent>
        </Alert>
      )}
    </div>
  );
}

