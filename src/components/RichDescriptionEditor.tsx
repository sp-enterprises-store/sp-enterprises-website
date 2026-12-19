'use client';

import React, { useRef, useState } from 'react';

export interface DescriptionBlock {
  id: string;
  type: 'text' | 'image';
  content: string; // HTML for text block, URL or Base64 for image block
  caption?: string;
}

interface RichDescriptionEditorProps {
  blocks: DescriptionBlock[];
  onChange: (blocks: DescriptionBlock[]) => void;
}

export default function RichDescriptionEditor({
  blocks,
  onChange,
}: RichDescriptionEditorProps) {
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const editorRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Word-style formatting command apply karne ke liye
  const execFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (activeBlockId && editorRefs.current[activeBlockId]) {
      const updatedHtml = editorRefs.current[activeBlockId]!.innerHTML;
      updateBlockContent(activeBlockId, updatedHtml);
    }
  };

  const updateBlockContent = (id: string, content: string) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, content } : b)));
  };

  const addTextBlock = () => {
    const newBlock: DescriptionBlock = {
      id: `txt-${Date.now()}`,
      type: 'text',
      content: '<p>Write product details here...</p>',
    };
    onChange([...blocks, newBlock]);
  };

  // Link se photo add karo
  const addImageByUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    const newBlock: DescriptionBlock = {
      id: `img-${Date.now()}`,
      type: 'image',
      content: url,
    };
    onChange([...blocks, newBlock]);
    setImageUrlInput('');
  };

  // File upload se photo add karo (Base64 preview + save)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const newBlock: DescriptionBlock = {
            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type: 'image',
            content: reader.result,
          };
          onChange([...blocks, newBlock]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const deleteBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
  };

  return (
    <div className="rounded-lg border border-neutral-700 bg-neutral-950 p-3 text-white space-y-3">
      {/* Word-Style Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded border border-neutral-800 bg-neutral-900 p-2">
        <button
          type="button"
          onClick={() => execFormat('bold')}
          className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs font-bold hover:bg-neutral-800"
          title="Bold (Gehra)"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => execFormat('italic')}
          className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs italic hover:bg-neutral-800"
          title="Italic"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => execFormat('underline')}
          className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs underline hover:bg-neutral-800"
          title="Underline"
        >
          U
        </button>
        <button
          type="button"
          onClick={() => execFormat('strikeThrough')}
          className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs line-through hover:bg-neutral-800"
          title="Strikethrough"
        >
          S
        </button>

        {/* Font Size (Chhota / Bada) */}
        <select
          onChange={(e) => {
            if (e.target.value) execFormat('fontSize', e.target.value);
          }}
          defaultValue=""
          className="rounded border border-neutral-700 bg-black px-1.5 py-1 text-xs text-white"
          title="Text Size"
        >
          <option value="" disabled>Size</option>
          <option value="2">Small (Chhota)</option>
          <option value="3">Normal</option>
          <option value="4">Medium</option>
          <option value="5">Large (Bada)</option>
          <option value="6">Heading</option>
        </select>

        {/* Text Color */}
        <label className="flex items-center gap-1 rounded border border-neutral-700 bg-black px-1.5 py-1 text-xs cursor-pointer" title="Text Color">
          <span>Color</span>
          <input
            type="color"
            onChange={(e) => execFormat('foreColor', e.target.value)}
            className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>

        {/* Highlight Color */}
        <label className="flex items-center gap-1 rounded border border-neutral-700 bg-black px-1.5 py-1 text-xs cursor-pointer" title="Highlight">
          <span>BG</span>
          <input
            type="color"
            onChange={(e) => execFormat('hiliteColor', e.target.value)}
            className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>

        {/* Alignment */}
        <button type="button" onClick={() => execFormat('justifyLeft')} className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs hover:bg-neutral-800" title="Left">⬅</button>
        <button type="button" onClick={() => execFormat('justifyCenter')} className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs hover:bg-neutral-800" title="Center">↔</button>
        <button type="button" onClick={() => execFormat('justifyRight')} className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs hover:bg-neutral-800" title="Right">➡</button>

        {/* Lists */}
        <button type="button" onClick={() => execFormat('insertUnorderedList')} className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs hover:bg-neutral-800" title="Bullet List">• List</button>
        <button type="button" onClick={() => execFormat('insertOrderedList')} className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs hover:bg-neutral-800" title="Number List">1. List</button>
      </div>

      {/* Add Controls: Text Block + Photo by URL + Photo by Upload */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={addTextBlock}
          className="rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold hover:bg-blue-500"
        >
          + Add Text
        </button>

        <input
          type="text"
          value={imageUrlInput}
          onChange={(e) => setImageUrlInput(e.target.value)}
          placeholder="Paste image URL (https://...)"
          className="flex-1 min-w-[180px] rounded border border-neutral-700 bg-black px-2.5 py-1.5 text-xs text-white"
        />
        <button
          type="button"
          onClick={addImageByUrl}
          className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-semibold hover:bg-emerald-500"
        >
          + Add URL
        </button>

        <label className="cursor-pointer rounded bg-amber-500 px-3 py-1.5 text-xs font-semibold text-black hover:bg-amber-400">
          + Upload Photo
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Blocks Preview & Editing List */}
      <div className="space-y-3">
        {blocks.map((block, idx) => (
          <div
            key={block.id}
            className="rounded border border-neutral-800 bg-black p-2.5 space-y-2"
          >
            {/* Block Action Header */}
            <div className="flex items-center justify-between text-[11px] text-neutral-400">
              <span>{block.type === 'text' ? 'Text Block' : 'Image Block'} #{idx + 1}</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => moveBlock(idx, -1)}
                  disabled={idx === 0}
                  className="rounded border border-neutral-700 px-2 py-0.5 disabled:opacity-40"
                >
                  ↑ Up
                </button>
                <button
                  type="button"
                  onClick={() => moveBlock(idx, 1)}
                  disabled={idx === blocks.length - 1}
                  className="rounded border border-neutral-700 px-2 py-0.5 disabled:opacity-40"
                >
                  ↓ Down
                </button>
                <button
                  type="button"
                  onClick={() => deleteBlock(block.id)}
                  className="rounded bg-red-600 px-2 py-0.5 text-white hover:bg-red-500"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Text Editor OR Live Image Thumbnail */}
            {block.type === 'text' ? (
              <div
                ref={(el) => {
                  editorRefs.current[block.id] = el;
                }}
                contentEditable
                suppressContentEditableWarning
                onFocus={() => setActiveBlockId(block.id)}
                onBlur={(e) => updateBlockContent(block.id, e.currentTarget.innerHTML)}
                dangerouslySetInnerHTML={{ __html: block.content }}
                className="min-h-[70px] rounded border border-neutral-700 bg-neutral-950 p-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            ) : (
              <div className="flex items-center gap-3">
                <img
                  src={block.content}
                  alt={`Preview ${idx + 1}`}
                  className="h-24 w-32 rounded border border-neutral-700 object-cover bg-neutral-900"
                />
                <input
                  type="text"
                  value={block.content}
                  onChange={(e) => updateBlockContent(block.id, e.target.value)}
                  className="flex-1 rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs text-neutral-300"
                  placeholder="Image URL"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}