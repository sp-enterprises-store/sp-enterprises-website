'use client';

import React, { useRef } from 'react';

export interface DescriptionBlock {
  id: string;
  type: 'text' | 'image';
  content: string;
  caption?: string;
  fontSize?: 'sm' | 'base' | 'lg' | 'xl';
  color?: string;
}

interface RichDescriptionEditorProps {
  blocks: DescriptionBlock[];
  onChange: (blocks: DescriptionBlock[]) => void;
  onUploadFile?: (file: File) => Promise<string | null>;
  uploading?: boolean;
}

const decodeEntities = (v: string) =>
  v
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `blk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const SIZE_CLASS: Record<NonNullable<DescriptionBlock['fontSize']>, string> = {
  sm: 'text-xs',
  base: 'text-sm',
  lg: 'text-lg',
  xl: 'text-2xl font-semibold',
};

export default function RichDescriptionEditor({
  blocks,
  onChange,
  onUploadFile,
  uploading = false,
}: RichDescriptionEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const textBlocks = blocks.filter((b) => b.type === 'text');
  const imageBlocks = blocks.filter((b) => b.type === 'image');

  const syncBlocks = (nextTexts: DescriptionBlock[], nextImages: DescriptionBlock[]) => {
    onChange([...nextTexts, ...nextImages]);
  };

  const addTextBlock = () => {
    syncBlocks(
      [...textBlocks, { id: uid(), type: 'text', content: '', fontSize: 'base', color: '#ffffff' }],
      imageBlocks
    );
  };

  const updateTextBlock = (id: string, patch: Partial<DescriptionBlock>) => {
    syncBlocks(
      textBlocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      imageBlocks
    );
  };

  const removeTextBlock = (id: string) => {
    syncBlocks(
      textBlocks.filter((b) => b.id !== id),
      imageBlocks
    );
  };

  const removeImageBlock = (id: string) => {
    syncBlocks(
      textBlocks,
      imageBlocks.filter((b) => b.id !== id)
    );
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: DescriptionBlock[] = [];

    for (const file of Array.from(files)) {
      let url: string | null = null;
      if (onUploadFile) {
        url = await onUploadFile(file);
      }
      if (!url) {
        url = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.readAsDataURL(file);
        });
      }
      if (url) {
        added.push({ id: uid(), type: 'image', content: url });
      }
    }

    if (added.length > 0) {
      syncBlocks(textBlocks, [...imageBlocks, ...added]);
    }
  };

  return (
    <div className="space-y-6 rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-white">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Text</h3>
          <button
            type="button"
            onClick={addTextBlock}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
          >
            + Add Text
          </button>
        </div>

        {textBlocks.length === 0 && (
          <p className="text-xs text-neutral-400">No text added yet.</p>
        )}

        {textBlocks.map((blk, i) => {
          const sizeKey = blk.fontSize ?? 'base';
          const colorVal = blk.color ?? '#ffffff';
          return (
            <div key={blk.id} className="space-y-2 rounded-lg border border-neutral-800 bg-neutral-900 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-300">
                <span>Text #{i + 1}</span>
                <div className="flex items-center gap-2">
                  <select
                    value={sizeKey}
                    onChange={(e) =>
                      updateTextBlock(blk.id, {
                        fontSize: e.target.value as DescriptionBlock['fontSize'],
                      })
                    }
                    aria-label="Text size"
                    className="rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="sm">Small</option>
                    <option value="base">Normal</option>
                    <option value="lg">Large</option>
                    <option value="xl">Heading</option>
                  </select>
                  <label className="flex items-center gap-1 rounded border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs text-neutral-300">
                    <span>Color</span>
                    <input
                      type="color"
                      value={colorVal}
                      onChange={(e) => updateTextBlock(blk.id, { color: e.target.value })}
                      className="h-4 w-6 cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removeTextBlock(blk.id)}
                    className="rounded bg-red-600/90 px-2 py-1 text-white hover:bg-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <textarea
                rows={4}
                value={decodeEntities(blk.content)}
                onChange={(e) => updateTextBlock(blk.id, { content: e.target.value })}
                placeholder="Write product description..."
                style={{ color: colorVal }}
                className={`w-full rounded-lg border border-neutral-700 bg-neutral-950 p-2.5 outline-none focus:border-blue-500 ${SIZE_CLASS[sizeKey]}`}
              />
            </div>
          );
        })}
      </div>

      <div className="space-y-3 border-t border-neutral-800 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Photos</h3>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-black hover:bg-amber-400 disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : '+ Add Photo'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>

        {imageBlocks.length === 0 && (
          <p className="text-xs text-neutral-400">No photos added yet.</p>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {imageBlocks.map((blk, i) => (
            <div key={blk.id} className="space-y-2 rounded-lg border border-neutral-800 bg-neutral-900 p-2">
              <img
                src={blk.content}
                alt={`Photo ${i + 1}`}
                className="h-32 w-full rounded object-cover bg-neutral-950"
              />
              <button
                type="button"
                onClick={() => removeImageBlock(blk.id)}
                className="w-full rounded bg-red-600/90 py-1 text-xs font-medium text-white hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
