"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@heroui/button";
import { LogOut, User } from "lucide-react";
import clsx from "clsx";
import Image from "next/image";

import { useAuth } from "@/hooks/useAuth";
import { useAvatar } from "@/hooks/useAvatar";

interface ProfileFooterProps {
  className?: string;
}

interface SimpleAvatarProps {
  avatarId?: string;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SimpleAvatar: React.FC<SimpleAvatarProps> = ({
  avatarId,
  name,
  size = "sm",
  className,
}) => {
  const { avatarUrl, loading, error } = useAvatar(avatarId || null);
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
  };

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Reset image error when avatarUrl changes
  useEffect(() => {
    setImageError(false);
  }, [avatarUrl]);

  if (loading) {
    return (
      <div
        className={clsx(
          "rounded-full bg-default-200 animate-pulse",
          sizeClasses[size],
          className,
        )}
      />
    );
  }

  const shouldShowImage = avatarUrl && !error && !imageError;

  return (
    <div
      className={clsx(
        "rounded-full flex items-center justify-center bg-primary text-primary-foreground font-medium overflow-hidden relative",
        sizeClasses[size],
        className,
      )}
    >
      {shouldShowImage ? (
        <Image
          fill
          alt={name}
          className="object-cover"
          sizes="(max-width: 768px) 32px, 32px"
          src={avatarUrl}
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="flex items-center justify-center w-full h-full">
          {initials || <User className="w-1/2 h-1/2" />}
        </div>
      )}
    </div>
  );
};

export const ProfileFooter: React.FC<ProfileFooterProps> = ({ className }) => {
  const { user, loading, logout, authenticated } = useAuth();

  if (loading || !authenticated || !user) {
    return (
      <div className={clsx("p-4 border-t border-divider", className)}>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-default-200 animate-pulse" />
          <div className="flex-1">
            <div className="w-20 h-3 bg-default-200 rounded animate-pulse mb-1" />
            <div className="w-16 h-2 bg-default-100 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // Просто передаем ID аватара вместо создания URL
  const avatarId = user.avatar || undefined;
  const displayName = user.first_name || user.email || "Пользователь";

  return (
    <div className={clsx("p-4 border-t border-divider", className)}>
      <div className="flex items-center space-x-3">
        <SimpleAvatar
          avatarId={avatarId}
          className="flex-shrink-0"
          name={displayName}
          size="sm"
        />

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">
            {displayName}
          </p>
          <p className="text-xs text-default-500 truncate">{user.email}</p>
        </div>

        <Button
          isIconOnly
          className="text-default-400 hover:text-danger flex-shrink-0"
          size="sm"
          title="Выйти"
          variant="light"
          onClick={logout}
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
