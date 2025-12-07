import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { 
  Download, 
  LogOut, 
  Mail, 
  Calendar,
  Users,
  Lock
} from "lucide-react";
import type { Preregistration } from "@shared/schema";

export default function Admin() {
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState("");

  const { data: preregistrations, isLoading, refetch } = useQuery<Preregistration[]>({
    queryKey: ["/api/admin/preregistrations"],
    queryFn: async () => {
      const res = await fetch("/api/admin/preregistrations", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    enabled: isAuthenticated,
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      
      if (res.ok) {
        const data = await res.json();
        setIsAuthenticated(true);
        setAuthToken(data.token);
        toast({
          title: "로그인 성공",
          description: "관리자 대시보드에 접속했습니다.",
        });
      } else if (res.status === 503) {
        toast({
          title: "관리자 접근 불가",
          description: "관리자 비밀번호가 설정되지 않았습니다.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "로그인 실패",
          description: "비밀번호가 올바르지 않습니다.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "오류",
        description: "서버 연결에 실패했습니다.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthToken("");
    setPassword("");
  };

  const handleExportCSV = async () => {
    try {
      const res = await fetch("/api/admin/preregistrations/csv", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      
      if (!res.ok) throw new Error("Failed to export");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "preregistrations.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "내보내기 완료",
        description: "CSV 파일이 다운로드되었습니다.",
      });
    } catch {
      toast({
        title: "내보내기 실패",
        description: "CSV 파일을 다운로드할 수 없습니다.",
        variant: "destructive",
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Lock className="w-8 h-8 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center mb-2">관리자 로그인</h1>
          <p className="text-muted-foreground text-center mb-6">
            사전신청 데이터를 관리하려면 로그인하세요
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="password"
              placeholder="관리자 비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="input-admin-password"
            />
            <Button type="submit" className="w-full" data-testid="button-admin-login">
              로그인
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold">탐쌤 관리자</h1>
          <Button variant="ghost" onClick={handleLogout} data-testid="button-logout">
            <LogOut className="w-4 h-4 mr-2" />
            로그아웃
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">총 사전신청</p>
                <p className="text-2xl font-bold" data-testid="text-total-count">
                  {isLoading ? "-" : preregistrations?.length || 0}
                </p>
              </div>
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center">
                <Mail className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">이번 주 신청</p>
                <p className="text-2xl font-bold" data-testid="text-weekly-count">
                  {isLoading ? "-" : preregistrations?.filter(p => {
                    if (!p.createdAt) return false;
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return new Date(p.createdAt) > weekAgo;
                  }).length || 0}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <Button onClick={handleExportCSV} className="w-full h-full" data-testid="button-export-csv">
              <Download className="w-5 h-5 mr-2" />
              CSV로 내보내기
            </Button>
          </Card>
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
            <h2 className="text-lg font-bold">사전신청 목록</h2>
            <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
              새로고침
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-muted-foreground">불러오는 중...</p>
            </div>
          ) : preregistrations && preregistrations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">이메일</th>
                    <th className="text-left py-3 px-4 font-medium">신청일</th>
                  </tr>
                </thead>
                <tbody>
                  {preregistrations.map((p) => (
                    <tr key={p.id} className="border-b" data-testid={`row-preregistration-${p.id}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          {p.email}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          {p.createdAt ? new Date(p.createdAt).toLocaleDateString("ko-KR") : "-"}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              아직 사전신청이 없습니다
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
