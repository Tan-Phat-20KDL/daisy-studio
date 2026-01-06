import React from 'react';
import ReactQuill from 'react-quill';
import { Download, Save, ArrowLeft } from 'lucide-react';
import { Button, Input } from './UI';
// @ts-ignore
import { asBlob } from 'html-docx-js-typescript';
import { saveAs } from 'file-saver';

interface RichEditorProps {
  title: string;
  content: string;
  onSave: (title: string, content: string) => void;
  onBack: () => void;
  isSaving?: boolean;
}

export const RichEditor = ({ title: initialTitle, content: initialContent, onSave, onBack, isSaving }: RichEditorProps) => {
  const [title, setTitle] = React.useState(initialTitle);
  const [value, setValue] = React.useState(initialContent);

  // Cấu hình Toolbar giống Word
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ],
  };

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'list', 'bullet',
    'align',
    'link', 'image'
  ];

  // Xuất ra file Word (.docx)
  const handleExportWord = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${title}</title>
      </head>
      <body>
        <h1>${title}</h1>
        ${value}
      </body>
      </html>
    `;
    
    // --- ĐOẠN SỬA LỖI Ở ĐÂY ---
    // Sử dụng (data: any) để tránh lỗi TypeScript xung đột giữa Blob và Buffer
    asBlob(htmlContent).then((data: any) => {
      saveAs(data as Blob, `${title || 'Idea'}.docx`);
    });
    // --------------------------
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-4 flex-1">
          <Button variant="ghost" size="icon" onClick={onBack} title="Quay lại">
            <ArrowLeft size={20} />
          </Button>
          <div className="flex-1 max-w-xl">
            <Input 
              value={title} 
              onChange={(e: any) => setTitle(e.target.value)}
              placeholder="Nhập tiêu đề ý tưởng..."
              className="text-lg font-bold border-none bg-transparent focus:ring-0 px-0 h-auto placeholder:font-normal"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportWord} title="Tải xuống file Word">
            <Download size={18} className="mr-2" /> Xuất Word
          </Button>
          <Button onClick={() => onSave(title, value)} isLoading={isSaving}>
            <Save size={18} className="mr-2" /> Lưu lại
          </Button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <ReactQuill 
          theme="snow" 
          value={value} 
          onChange={setValue} 
          modules={modules}
          formats={formats}
          className="flex-1 flex flex-col"
          placeholder="Bắt đầu viết ý tưởng nội dung của bạn tại đây..."
        />
        {/* CSS Tùy chỉnh cho Editor giống Word */}
        <style>{`
          .quill { display: flex; flex-direction: column; height: 100%; }
          .ql-container { flex: 1; overflow-y: auto; font-family: 'Inter', sans-serif; font-size: 16px; background: #f1f5f9; padding: 20px; }
          .ql-editor { 
            padding: 40px; 
            min-height: 100%; 
            width: 100%; 
            max-width: 800px; 
            margin: 0 auto; 
            background: white; 
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); 
          }
          .ql-toolbar { border: none !important; border-bottom: 1px solid #e2e8f0 !important; background: #fff; padding: 12px !important; z-index: 10; }
        `}</style>
      </div>
    </div>
  );
};