import { useState, type FormEvent, type ReactNode } from "react";
import { Eye, EyeOff, Lock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verifyPasswordHash } from "@/utils/crypto.util";

interface PasswordGuardProps {
  expectedHash?: string;
  storageKey: string;
  title?: string;
  description?: string;
  children: ReactNode;
}

function readUnlockedSession(storageKey: string, normalizedHash: string): boolean {
  if (!normalizedHash) return false;
  try {
    return sessionStorage.getItem(storageKey) === normalizedHash;
  } catch {
    return false;
  }
}

function writeUnlockedSession(storageKey: string, normalizedHash: string): void {
  try {
    sessionStorage.setItem(storageKey, normalizedHash);
  } catch {
    // Ignore storage failures (e.g. restricted browser privacy mode)
  }
}

/**
 * Protects a route by requiring a password matching a configured SHA-256 hash.
 * Stores unlock state in sessionStorage for the current browser tab session.
 */
export function PasswordGuard({
  expectedHash = "",
  storageKey,
  title = "Khu vực được bảo vệ",
  description = "Vui lòng nhập mật khẩu trang web để tiếp tục truy cập.",
  children,
}: PasswordGuardProps) {
  const normalizedHash = expectedHash.trim().toLowerCase();
  const [isUnlocked, setIsUnlocked] = useState(() =>
    readUnlockedSession(storageKey, normalizedHash),
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  if (isUnlocked) {
    return <>{children}</>;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password) {
      setError("Vui lòng nhập mật khẩu.");
      return;
    }

    setIsVerifying(true);
    setError("");
    try {
      const isValid = await verifyPasswordHash(password, normalizedHash);
      if (isValid) {
        writeUnlockedSession(storageKey, normalizedHash);
        setIsUnlocked(true);
        setPassword("");
      } else {
        setError("Mật khẩu không chính xác.");
      }
    } finally {
      setIsVerifying(false);
    }
  };

  if (!normalizedHash) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <Card className="w-full max-w-sm p-4!">
          <CardHeader className="items-center text-center">
            <div className="mx-auto mb-1 flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="size-5" />
            </div>
            <CardTitle className="text-sm font-semibold">
              Chưa cấu hình mật khẩu
            </CardTitle>
            <CardDescription>
              Vui lòng thiết lập biến môi trường{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
                VITE_USERS_PASSWORD_HASH
              </code>{" "}
              trong tệp <code className="rounded bg-muted px-1 py-0.5 text-[11px]">.env</code>.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <Card className="w-full max-w-sm p-4!">
        <CardHeader className="items-center text-center">
          <div className="mx-auto mb-1 flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="size-5" />
          </div>
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="route-password" className="text-xs">
                Mật khẩu
              </Label>
              <div className="relative">
                <Input
                  id="route-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Nhập mật khẩu..."
                  autoFocus
                  autoComplete="current-password"
                  aria-invalid={Boolean(error)}
                  className="pr-8"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute inset-y-0 right-0 flex items-center px-2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                </button>
              </div>
              {error && (
                <p className="text-[11px] font-medium text-destructive">
                  {error}
                </p>
              )}
            </div>

            <Button type="submit" disabled={isVerifying} className="w-full">
              {isVerifying ? "Đang kiểm tra..." : "Mở khóa"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
