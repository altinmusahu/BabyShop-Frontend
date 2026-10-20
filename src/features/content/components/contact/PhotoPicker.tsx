import { useId } from 'react';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';

const MAX_BYTES = 8 * 1024 * 1024;

type PhotoPickerProps = {
  photo: File | null;
  onChange: (photo: File | null) => void;
  className?: string;
};

/** "+ Joindre une photo (facultatif)": one image up to 8 MB, shown by name once chosen. */
export function PhotoPicker({ photo, onChange, className }: PhotoPickerProps) {
  const t = useTranslations('contact');
  const id = useId();

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label
        htmlFor={id}
        className="flex min-h-16 cursor-pointer items-center justify-center rounded-card border-2 border-dashed border-line px-4 font-extrabold text-deep transition-colors hover:bg-lilas has-focus-visible:outline-3 has-focus-visible:outline-deep"
      >
        {photo ? t('photoChosen', { name: photo.name }) : `+ ${t('attachPhoto')}`}
        <input
          id={id}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            onChange(file && file.size <= MAX_BYTES ? file : null);
          }}
        />
      </label>
      {photo && (
        <button
          type="button"
          className="link self-start text-small"
          onClick={() => {
            onChange(null);
          }}
        >
          {t('removePhoto')}
        </button>
      )}
    </div>
  );
}
