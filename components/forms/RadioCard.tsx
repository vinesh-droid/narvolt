import clsx from 'clsx';
import type { UseFormRegisterReturn } from 'react-hook-form';

export function RadioCard({
  value,
  checked,
  title,
  text,
  icon,
  register,
}: {
  value: string;
  checked: boolean;
  title: string;
  text: string;
  icon?: React.ReactNode;
  register: UseFormRegisterReturn;
}) {
  return (
    <label
      className={clsx(
        'flex cursor-pointer gap-3 rounded-card border-2 bg-white p-4 transition duration-fast',
        checked ? 'border-ink' : 'border-line hover:border-steel',
      )}
    >
      <input
        type="radio"
        value={value}
        {...register}
        className="mt-1 h-[18px] w-[18px] accent-[#0B1220]"
      />
      <span>
        <span className="flex items-center gap-2 font-semibold">
          {icon}
          {title}
        </span>
        <span className="mt-0.5 block text-sm text-steel">{text}</span>
      </span>
    </label>
  );
}
