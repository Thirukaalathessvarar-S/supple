import { useEffect, useRef, useState } from 'react';
import type { NewImage } from '../interfaces/types.ts';

// picked files with a blob preview each , every preview is freed on remove and when the form closes
export default function useFilePreview() {
  const [files, setFiles] = useState<NewImage[]>([]);
  const filesRef = useRef<NewImage[]>([]);

  // the unmount cleanup below reads the latest list from here
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, []);

  function addFiles(picked: File[]) {
    setFiles((prev) => [...prev, ...picked.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
  }

  function removeFile(preview: string) {
    URL.revokeObjectURL(preview);
    setFiles((prev) => prev.filter((item) => item.preview !== preview));
  }

  function clearFiles() {
    files.forEach((item) => URL.revokeObjectURL(item.preview));
    setFiles([]);
  }

  // one picked file in place of the old one , for a single image box
  function replaceFile(file: File) {
    files.forEach((item) => URL.revokeObjectURL(item.preview));
    setFiles([{ file, preview: URL.createObjectURL(file) }]);
  }

  return { files, addFiles, removeFile, clearFiles, replaceFile };
}
