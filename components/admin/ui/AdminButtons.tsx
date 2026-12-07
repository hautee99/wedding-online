'use client';

import React from 'react';

export type ButtonVariant =
  | 'primary'      // Ruby gradient, gold hover/shadow
  | 'outline'      // White bg, ruby text, gold border
  | 'danger'       // Solid red/crimson gradient
  | 'danger-soft'  // Light rose bg, crimson text, soft border
  | 'ghost'        // White bg, neutral gray text/border
  | 'success'      // Light green bg, dark green text
  | 'gold';        // Gold gradient

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: React.ReactNode;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children?: React.ReactNode;
  fullWidth?: boolean;
}

/** Nút quản trị: màu, viền, trạng thái hover/focus/active/disabled nằm trong app/admin/admin.css (.admin-btn). */
export const AdminButton: React.FC<AdminButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  leftIcon,
  rightIcon,
  children,
  fullWidth = false,
  disabled,
  className = '',
  ...rest
}) => {
  const leadingIcon = leftIcon || icon;
  return (
    <button
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={`admin-btn admin-btn-${variant} admin-btn-${size}${fullWidth ? ' admin-btn-full' : ''} ${className}`}
      {...rest}
    >
      {isLoading ? <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" /> : leadingIcon && <span className="admin-btn-icon" aria-hidden="true">{leadingIcon}</span>}
      {children}
      {!isLoading && rightIcon && <span className="admin-btn-icon" aria-hidden="true">{rightIcon}</span>}
    </button>
  );
};

// Convenient Semantic Shortcuts
export const AdminButtonPrimary: React.FC<AdminButtonProps> = (props) => (
  <AdminButton variant="primary" {...props} />
);

export const AdminButtonOutline: React.FC<AdminButtonProps> = (props) => (
  <AdminButton variant="outline" {...props} />
);

export const AdminButtonDanger: React.FC<AdminButtonProps> = (props) => (
  <AdminButton variant="danger" {...props} />
);

export const AdminButtonDangerSoft: React.FC<AdminButtonProps> = (props) => (
  <AdminButton variant="danger-soft" {...props} />
);

export const AdminButtonGhost: React.FC<AdminButtonProps> = (props) => (
  <AdminButton variant="ghost" {...props} />
);
