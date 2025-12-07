import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Clock, 
  Brain, 
  Target, 
  Smartphone, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  ArrowRight,
  Zap,
  BarChart3,
  BookOpen,
  Sparkles,
  Download,
  Mail,
  Bot,
  Share2,
  Lightbulb,
  Scale,
  Users,
  GraduationCap,
  Trophy,
  Star,
  TrendingUp,
  Flame,
  type LucideIcon
} from "lucide-react";
import { SiApple, SiGoogleplay, SiKakaotalk, SiFacebook, SiInstagram } from "react-icons/si";
import type { Problem, ProblemMaterial, QuizResult } from "@shared/schema";
import logoImage from "@assets/제목을_입력해주세요_-001_(12)_1765080286479.png";
import appFlowM1 from "@assets/KakaoTalk_20250904_135114086_01_1765085989923.png";
import appFlowOX1 from "@assets/OX-2,_정답일_때_1765086200697.png";
import appFlowM3 from "@assets/M-3,_오답노트_메인페이지_1765086266200.png";
import appFlowA2 from "@assets/A-2,_AI_분석_리포트_1765086266201.png";
import { trackConversion } from "@/lib/analytics";

const APP_STORE_URL = "https://apps.apple.com/app/tamsam";
const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=kr.tamsam.app";

type Subject = "윤리와사상" | "생활과윤리" | "사회문화";

const subjects: { id: Subject; name: string; description: string; icon: LucideIcon; color: string; bgColor: string }[] = [
  { 
    id: "윤리와사상", 
    name: "윤리와 사상", 
    description: "동서양 사상가들의 철학과 윤리관",
    icon: Lightbulb,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10"
  },
  { 
    id: "생활과윤리", 
    name: "생활과 윤리", 
    description: "현대 사회의 윤리적 쟁점과 문제",
    icon: Scale,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10"
  },
  { 
    id: "사회문화", 
    name: "사회문화", 
    description: "사회 현상과 문화에 대한 탐구",
    icon: Users,
    color: "text-violet-500",
    bgColor: "bg-violet-500/10"
  },
];

function MaterialRenderer({ data }: { data?: ProblemMaterial }) {
  if (!data) return null;

  switch (data.type) {
    case "text_box":
      if (!data.content || data.content.trim() === "") return null;
      return (
        <div className="bg-muted rounded-md p-4 my-4">
          {data.title && <p className="font-semibold mb-2 text-sm">{data.title}</p>}
          <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">{data.content}</p>
        </div>
      );

    case "conversation":
      if (!data.lines || data.lines.length === 0) return null;
      return (
        <div className="bg-muted rounded-md p-4 my-4 space-y-2">
          {data.lines.map((line, i) => (
            <div key={i} className="flex gap-2">
              <span className="font-medium text-sm text-muted-foreground shrink-0">{line.speaker}:</span>
              <span className="text-sm text-foreground">{line.text.replace(/^"|"$/g, '')}</span>
            </div>
          ))}
        </div>
      );

    case "table":
      if (!data.rows || data.rows.length === 0) return null;
      return (
        <div className="my-4 overflow-x-auto">
          {data.title && <p className="font-semibold mb-2 text-sm text-center">&lt; {data.title} &gt;</p>}
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-muted">
                {data.headers.map((h, i) => (
                  <th key={i} className="border border-border px-3 py-2 text-left font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="border border-border px-3 py-2">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {data.note && <p className="text-xs text-muted-foreground mt-2 text-right">{data.note}</p>}
        </div>
      );

    case "chart":
      if (!data.data || !data.data.values || data.data.values.length === 0) return null;
      const maxVal = Math.max(...data.data.values, 1);
      return (
        <div className="my-4">
          {data.title && <p className="font-semibold mb-3 text-sm text-center">{data.title}</p>}
          <div className="flex items-end justify-around h-40 border-b border-border pb-2">
            {data.data.values.map((val, i) => (
              <div key={i} className="flex flex-col items-center flex-1">
                <span className="text-xs text-muted-foreground mb-1">{val}</span>
                <div 
                  className="w-8 bg-primary rounded-t-sm transition-all" 
                  style={{ height: `${(val / maxVal) * 100}%`, minHeight: 4 }} 
                />
                <span className="text-xs font-medium mt-2">{data.data.labels[i]}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case "image":
      if (!data.url || data.url.trim() === "") return null;
      return (
        <div className="my-4">
          <img 
            src={data.url} 
            alt={data.alt_text || "문제 자료 이미지"} 
            className="w-full max-h-48 object-contain rounded-md"
          />
          {data.alt_text && <p className="text-xs text-muted-foreground mt-2 text-center">{data.alt_text}</p>}
        </div>
      );

    default:
      return null;
  }
}

function QuizCard({ 
  problem, 
  questionNumber, 
  totalQuestions,
  onAnswer 
}: { 
  problem: Problem; 
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: string, isCorrect: boolean) => void;
}) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const choices = problem.kind === "choice" 
    ? [problem.s1, problem.s2, problem.s3, problem.s4].filter(Boolean) as string[]
    : [];

  const handleAnswer = (answer: string) => {
    if (showResult) return;
    setSelectedAnswer(answer);
    setShowResult(true);
    
    const isCorrect = answer === problem.a;
    setTimeout(() => {
      setShowExplanation(true);
    }, 500);
  };

  const handleNext = () => {
    if (!selectedAnswer) return;
    const isCorrect = selectedAnswer === problem.a;
    onAnswer(selectedAnswer, isCorrect);
  };

  const isCorrect = selectedAnswer === problem.a;

  return (
    <Card className="w-full max-w-lg mx-auto p-6 shadow-lg">
      <div className="flex items-center justify-between mb-4 gap-2">
        <Badge variant="secondary" className="text-xs" data-testid="badge-unit">
          {problem.unitId}
        </Badge>
        <span className="text-sm text-muted-foreground" data-testid="text-progress">
          {questionNumber} / {totalQuestions}
        </span>
      </div>

      <div className="w-full bg-muted rounded-full h-1.5 mb-6">
        <div 
          className="bg-primary h-1.5 rounded-full transition-all duration-300" 
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>

      <MaterialRenderer data={problem.data} />

      <p className="text-base leading-relaxed mb-6 font-medium">{problem.q}</p>

      {problem.kind === "ox" ? (
        <div className="flex gap-4 justify-center">
          <Button
            size="lg"
            variant={showResult && selectedAnswer === "1" ? (isCorrect ? "default" : "destructive") : "outline"}
            className={`w-32 h-32 text-4xl font-bold ${
              showResult && problem.a === "1" && !isCorrect ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => handleAnswer("1")}
            disabled={showResult}
            data-testid="button-ox-o"
          >
            O
          </Button>
          <Button
            size="lg"
            variant={showResult && selectedAnswer === "2" ? (isCorrect ? "default" : "destructive") : "outline"}
            className={`w-32 h-32 text-4xl font-bold ${
              showResult && problem.a === "2" && !isCorrect ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => handleAnswer("2")}
            disabled={showResult}
            data-testid="button-ox-x"
          >
            X
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {choices.map((choice, idx) => {
            const answerNum = String(idx + 1);
            const isSelected = selectedAnswer === answerNum;
            const isCorrectAnswer = problem.a === answerNum;
            
            return (
              <Button
                key={idx}
                variant={showResult && isSelected ? (isCorrect ? "default" : "destructive") : "outline"}
                className={`w-full justify-start text-left h-auto py-3 px-4 whitespace-normal ${
                  showResult && isCorrectAnswer && !isSelected ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => handleAnswer(answerNum)}
                disabled={showResult}
                data-testid={`button-choice-${idx + 1}`}
              >
                <span className="font-medium mr-3 shrink-0">{idx + 1}.</span>
                <span className="text-sm break-words">{choice}</span>
              </Button>
            );
          })}
        </div>
      )}

      {showResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          <div className={`flex items-center gap-2 mb-3 ${isCorrect ? "text-success" : "text-destructive"}`}>
            {isCorrect ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            <span className="font-semibold">{isCorrect ? "정답입니다!" : "오답입니다"}</span>
          </div>
          
          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-muted rounded-md p-4 mb-4"
            >
              <p className="text-sm leading-relaxed text-muted-foreground">{problem.explain}</p>
            </motion.div>
          )}

          <Button className="w-full" onClick={handleNext} data-testid="button-next-question">
            {questionNumber < totalQuestions ? "다음 문제" : "결과 보기"}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      )}
    </Card>
  );
}

function DiagnosisPreview({ result }: { result: QuizResult }) {
  const percentage = Math.round((result.correctAnswers / result.totalQuestions) * 100);
  const isGoodScore = percentage >= 80;
  const isGreatScore = percentage >= 90;

  const getScoreIcon = () => {
    if (isGreatScore) return { icon: Trophy, color: "text-yellow-500", bgColor: "bg-yellow-500/10" };
    if (isGoodScore) return { icon: Star, color: "text-emerald-500", bgColor: "bg-emerald-500/10" };
    return { icon: TrendingUp, color: "text-blue-500", bgColor: "bg-blue-500/10" };
  };

  const scoreStyle = getScoreIcon();

  return (
    <Card className="w-full max-w-lg mx-auto p-6 shadow-lg overflow-visible">
      <div className="flex items-center gap-3 mb-6">
        <div className={`w-12 h-12 rounded-full ${scoreStyle.bgColor} flex items-center justify-center`}>
          <scoreStyle.icon className={`w-6 h-6 ${scoreStyle.color}`} />
        </div>
        <div>
          <h3 className="font-bold text-lg">퀴즈 결과</h3>
          <p className="text-sm text-muted-foreground">수고하셨습니다!</p>
        </div>
      </div>

      <div className="text-center py-8 relative">
        {isGreatScore && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Flame className="w-32 h-32 text-orange-400/20" />
          </div>
        )}
        <div className={`text-6xl font-bold mb-4 ${isGreatScore ? "text-yellow-500" : isGoodScore ? "text-emerald-500" : "text-primary"}`} data-testid="text-score">
          {percentage}%
        </div>
        <p className="text-lg mb-2" data-testid="text-result-summary">
          <span className="font-bold">{result.totalQuestions}문제</span> 중{" "}
          <span className={`font-bold ${isGreatScore ? "text-yellow-500" : isGoodScore ? "text-emerald-500" : "text-primary"}`}>{result.correctAnswers}문제</span> 맞았어요!
        </p>
        <p className="text-sm text-muted-foreground">
          {isGreatScore 
            ? "완벽해요! 정말 대단합니다!" 
            : isGoodScore 
              ? "훌륭해요! 꾸준히 학습하면 더 좋은 결과를 얻을 수 있어요." 
              : "아쉽지만 괜찮아요! 앱에서 약점을 분석하고 보완해보세요."
          }
        </p>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-md p-4 mb-6">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium mb-1">나의 약점이 궁금하다면?</p>
            <p className="text-xs text-muted-foreground">
              탐쌤 앱에서 AI가 분석한 약점 키워드와 맞춤 학습 추천을 받아보세요!
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Button className="flex-1" asChild>
          <a 
            href={APP_STORE_URL} 
            target="_blank" 
            rel="noopener noreferrer"
            data-testid="link-appstore-result"
            onClick={() => trackConversion("app_download", { store: "app_store" })}
          >
            <SiApple className="w-4 h-4 mr-2" />
            앱에서 약점 분석하기
          </a>
        </Button>
        <Button variant="outline" className="flex-1" asChild>
          <a 
            href={PLAY_STORE_URL} 
            target="_blank" 
            rel="noopener noreferrer"
            data-testid="link-playstore-result"
            onClick={() => trackConversion("app_download", { store: "play_store" })}
          >
            <SiGoogleplay className="w-4 h-4 mr-2" />
            Google Play
          </a>
        </Button>
      </div>
    </Card>
  );
}

export default function Home() {
  const { toast } = useToast();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [answers, setAnswers] = useState<{ problemIndex: number; userAnswer: string; isCorrect: boolean }[]>([]);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [email, setEmail] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { data: problems, isLoading: problemsLoading, isError: problemsError, refetch: refetchProblems } = useQuery<Problem[]>({
    queryKey: selectedSubject ? [`/api/quiz/${selectedSubject}`] : ["quiz-disabled"],
    enabled: !!selectedSubject && quizStarted,
  });

  const preregisterMutation = useMutation({
    mutationFn: async (emailValue: string) => {
      return apiRequest("POST", "/api/preregister", { email: emailValue });
    },
    onSuccess: () => {
      toast({
        title: "사전 신청 완료!",
        description: "출시 소식을 가장 먼저 알려드릴게요.",
      });
      setEmail("");
      queryClient.invalidateQueries({ queryKey: ["/api/preregister"] });
      trackConversion("preregister");
    },
    onError: () => {
      toast({
        title: "신청 실패",
        description: "이미 신청된 이메일이거나 잠시 후 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const handleStartQuiz = (subject: Subject) => {
    setSelectedSubject(subject);
    setQuizStarted(true);
    setCurrentProblemIndex(0);
    setAnswers([]);
    setQuizResult(null);
    trackConversion("quiz_start", { subject });
  };

  const handleAnswer = (answer: string, isCorrect: boolean) => {
    const newAnswers = [...answers, { problemIndex: currentProblemIndex, userAnswer: answer, isCorrect }];
    setAnswers(newAnswers);

    if (problems && currentProblemIndex < problems.length - 1) {
      setCurrentProblemIndex(prev => prev + 1);
    } else if (problems) {
      const unitMap = new Map<string, { total: number; correct: number }>();
      problems.forEach((p, idx) => {
        const ans = newAnswers.find(a => a.problemIndex === idx);
        const current = unitMap.get(p.unitId) || { total: 0, correct: 0 };
        current.total += 1;
        if (ans?.isCorrect) current.correct += 1;
        unitMap.set(p.unitId, current);
      });

      const unitStats = Array.from(unitMap.entries()).map(([unitId, stats]) => ({
        unitId,
        total: stats.total,
        correct: stats.correct,
        percentage: (stats.correct / stats.total) * 100,
      }));

      const correctAnswers = newAnswers.filter(a => a.isCorrect).length;
      setQuizResult({
        subject: selectedSubject!,
        totalQuestions: problems.length,
        correctAnswers,
        unitStats,
      });
      trackConversion("quiz_complete", { 
        subject: selectedSubject!, 
        total_questions: problems.length, 
        correct_answers: correctAnswers,
        score_percentage: Math.round((correctAnswers / problems.length) * 100)
      });
    }
  };

  const handlePreregister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({
        title: "이메일을 확인해주세요",
        description: "올바른 이메일 형식을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }
    preregisterMutation.mutate(email);
  };

  const resetQuiz = () => {
    setSelectedSubject(null);
    setQuizStarted(false);
    setCurrentProblemIndex(0);
    setAnswers([]);
    setQuizResult(null);
  };

  const scrollToQuiz = () => {
    document.getElementById("quiz-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-background/95 backdrop-blur-sm shadow-sm" : "bg-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <img 
            src={logoImage} 
            alt="탐쌤 로고" 
            className="h-8 w-auto"
            data-testid="img-logo"
          />
          <Button onClick={scrollToQuiz} data-testid="button-header-cta">
            무료 체험하기
          </Button>
        </div>
      </header>

      <section className="pt-24 pb-20 px-4 bg-gradient-to-b from-background to-primary/5">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <Badge variant="secondary" className="mb-6" data-testid="badge-hero">
              수능 사회탐구 AI 학습 앱
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight text-balance">
              자투리 시간 최적화<br />
              <span className="text-primary">AI 탐구과목 학습서비스</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 text-balance">
              버스 기다리는 5분, 점심시간 10분. 짧은 시간도 놓치지 마세요.<br />
              AI가 당신의 약점을 분석하고, 딱 맞는 문제를 추천해 드립니다.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={scrollToQuiz} data-testid="button-hero-cta">
                지금 바로 체험하기
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a 
                  href={APP_STORE_URL} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  data-testid="link-appstore-hero"
                  onClick={() => trackConversion("app_download", { store: "app_store" })}
                >
                  <SiApple className="w-5 h-5 mr-2" />
                  App Store
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a 
                  href={PLAY_STORE_URL} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  data-testid="link-playstore-hero"
                  onClick={() => trackConversion("app_download", { store: "play_store" })}
                >
                  <SiGoogleplay className="w-5 h-5 mr-2" />
                  Google Play
                </a>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">탐구과목 공부, 이런 고민 있으시죠?</h2>
            <p className="text-muted-foreground">많은 학생들이 겪는 문제를 탐쌤이 해결합니다</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              { icon: Clock, title: "자투리 시간 활용이 어려워요", desc: "교과서는 무겁고, 문제집은 펴기도 전에 시간이 끝나버려요." },
              { icon: Target, title: "내 약점이 뭔지 모르겠어요", desc: "어떤 단원을 더 공부해야 하는지 스스로 파악하기 어려워요." },
              { icon: BookOpen, title: "기존 앱은 불편해요", desc: "문제 풀다 보면 같은 유형만 나오고, 내 수준에 안 맞아요." },
              { icon: Brain, title: "효율적인 학습법을 모르겠어요", desc: "무작정 많이 풀기보다 제대로 푸는 방법이 필요해요." },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="p-6 h-full">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
                      <item.icon className="w-6 h-6 text-destructive" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="quiz-section" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <Badge variant="secondary" className="mb-4">무료 체험</Badge>
            <h2 className="text-3xl font-bold mb-4">지금 바로 문제를 풀어보세요</h2>
            <p className="text-muted-foreground">과목을 선택하고 AI 학습을 체험해보세요</p>
          </motion.div>

          {!quizStarted && !quizResult && (
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {subjects.map((subject, idx) => (
                <motion.div
                  key={subject.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <Card 
                    className="p-6 cursor-pointer hover-elevate transition-all h-full group"
                    onClick={() => handleStartQuiz(subject.id)}
                    data-testid={`card-subject-${subject.id}`}
                  >
                    <div className={`w-14 h-14 rounded-xl ${subject.bgColor} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
                      <subject.icon className={`w-7 h-7 ${subject.color}`} />
                    </div>
                    <h3 className="font-bold text-lg mb-2">{subject.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{subject.description}</p>
                    <Button variant="outline" className="w-full">
                      시작하기
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {quizStarted && problemsLoading && (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-muted-foreground">문제를 불러오는 중...</p>
            </div>
          )}

          {quizStarted && problemsError && (
            <div className="text-center py-12">
              <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">문제를 불러오지 못했습니다</p>
              <p className="text-muted-foreground mb-4">네트워크 연결을 확인하고 다시 시도해주세요.</p>
              <div className="flex gap-3 justify-center">
                <Button onClick={() => refetchProblems()} data-testid="button-retry-fetch">
                  다시 시도
                </Button>
                <Button variant="outline" onClick={resetQuiz} data-testid="button-back-to-subjects">
                  과목 선택으로 돌아가기
                </Button>
              </div>
            </div>
          )}

          {quizStarted && problems && problems.length > 0 && !problemsError && !quizResult && (
            <motion.div
              key={currentProblemIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <QuizCard
                key={`quiz-${currentProblemIndex}`}
                problem={problems[currentProblemIndex]}
                questionNumber={currentProblemIndex + 1}
                totalQuestions={problems.length}
                onAnswer={handleAnswer}
              />
            </motion.div>
          )}

          {quizResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <DiagnosisPreview result={quizResult} />
              <div className="text-center">
                <Button onClick={resetQuiz} variant="outline" data-testid="button-retry">
                  다른 과목 도전하기
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold mb-4">탐쌤이 해결해드립니다</h2>
            <p className="text-muted-foreground">효율적인 탐구과목 학습을 위한 4가지 핵심 기능</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Zap, title: "마이크로러닝", desc: "5분이면 충분! 짧은 시간에 집중해서 학습할 수 있어요.", color: "text-yellow-500", bgColor: "bg-yellow-500/10" },
              { icon: Brain, title: "AI 맞춤 추천", desc: "약점을 분석해서 지금 꼭 풀어야 할 문제를 추천해요.", color: "text-pink-500", bgColor: "bg-pink-500/10" },
              { icon: BarChart3, title: "실시간 분석", desc: "단원별, 유형별 정확한 통계로 학습 현황을 파악해요.", color: "text-cyan-500", bgColor: "bg-cyan-500/10" },
              { icon: Smartphone, title: "편리한 UX", desc: "한 손으로 편하게, 어디서든 문제를 풀 수 있어요.", color: "text-green-500", bgColor: "bg-green-500/10" },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="p-6 text-center h-full">
                  <div className={`w-16 h-16 rounded-full ${item.bgColor} flex items-center justify-center mx-auto mb-4`}>
                    <item.icon className={`w-8 h-8 ${item.color}`} />
                  </div>
                  <h3 className="font-bold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <Badge variant="secondary" className="mb-4">앱 미리보기</Badge>
            <h2 className="text-3xl font-bold mb-4">탐쌤과 함께하는 학습 플로우</h2>
            <p className="text-muted-foreground">과목 선택부터 AI 분석까지, 4단계로 완성되는 맞춤 학습</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
            {[
              {
                step: 1,
                image: appFlowM1,
                title: "과목 선택",
                desc: "원하는 과목을 고르고 랜덤 또는 추천 문제를 풀어봐요",
              },
              {
                step: 2,
                image: appFlowOX1,
                title: "스낵 퀴즈 풀이",
                desc: "자투리시간에 딱 맞는 길이의 OX/4지선다 문제를 빠르고 편하게 풀어요",
              },
              {
                step: 3,
                image: appFlowM3,
                title: "AI 학습 리포트",
                desc: "나의 학습지표, 강점 약점 등을 한눈에 파악해요",
              },
              {
                step: 4,
                image: appFlowA2,
                title: "AI 추천 문제",
                desc: "AI가 추천한 맞춤문제를 풀며 약점을 보완해요",
              },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="flex flex-col items-center"
              >
                <div className="relative mb-4 w-full max-w-[200px]">
                  <div className="absolute -top-3 -left-3 w-8 h-8 bg-[#277EEE] rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg z-10">
                    {item.step}
                  </div>
                  <div className="relative rounded-2xl overflow-hidden shadow-xl border border-border bg-card aspect-[9/19.5]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover object-top"
                      data-testid={`img-flow-step-${item.step}`}
                    />
                  </div>
                  {idx < 3 && (
                    <div className="hidden lg:flex absolute top-1/2 -right-4 transform -translate-y-1/2 z-20">
                      <ChevronRight className="w-6 h-6 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <h3 className="font-bold text-lg mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="text-center mt-12"
          >
            <p className="text-muted-foreground mb-6">
              지금 앱을 다운로드하고 나만의 학습 여정을 시작하세요
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <a 
                  href={APP_STORE_URL} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  data-testid="link-appstore-flow"
                  onClick={() => trackConversion("app_download", { store: "app_store" })}
                >
                  <SiApple className="w-5 h-5 mr-2" />
                  App Store에서 다운로드
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a 
                  href={PLAY_STORE_URL} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  data-testid="link-playstore-flow"
                  onClick={() => trackConversion("app_download", { store: "play_store" })}
                >
                  <SiGoogleplay className="w-5 h-5 mr-2" />
                  Google Play에서 다운로드
                </a>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="download" className="py-20 px-4 bg-gradient-to-br from-primary to-primary/80">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold text-primary-foreground mb-4">
              지금 바로 다운로드하세요
            </h2>
            <p className="text-primary-foreground/80 mb-8">
              App Store와 Google Play에서 탐쌤을 만나보세요
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button size="lg" variant="secondary" asChild>
                <a 
                  href={APP_STORE_URL} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  data-testid="link-appstore-download"
                  onClick={() => trackConversion("app_download", { store: "app_store" })}
                >
                  <SiApple className="w-5 h-5 mr-2" />
                  App Store
                </a>
              </Button>
              <Button size="lg" variant="secondary" asChild>
                <a 
                  href={PLAY_STORE_URL} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  data-testid="link-playstore-download"
                  onClick={() => trackConversion("app_download", { store: "play_store" })}
                >
                  <SiGoogleplay className="w-5 h-5 mr-2" />
                  Google Play
                </a>
              </Button>
            </div>

            <div className="border-t border-primary-foreground/20 pt-8">
              <h3 className="text-lg font-semibold text-primary-foreground mb-4">
                출시 알림을 받아보세요
              </h3>
              <p className="text-primary-foreground/80 mb-6 text-sm">
                사전 신청하시면 정식 출시 소식을 가장 먼저 알려드립니다.
              </p>
              
              <form onSubmit={handlePreregister} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto mb-8">
                <Input
                  type="email"
                  placeholder="이메일 주소를 입력하세요"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-primary-foreground text-foreground"
                  data-testid="input-email"
                />
                <Button 
                  type="submit" 
                  variant="outline"
                  className="border-primary-foreground text-primary-foreground"
                  disabled={preregisterMutation.isPending}
                  data-testid="button-preregister"
                >
                  {preregisterMutation.isPending ? "처리 중..." : "신청하기"}
                  <Mail className="w-4 h-4 ml-2" />
                </Button>
              </form>

              <div className="flex items-center justify-center gap-2 mb-4">
                <Share2 className="w-4 h-4 text-primary-foreground/80" />
                <span className="text-sm text-primary-foreground/80">친구에게 공유하기</span>
              </div>
              <div className="flex justify-center gap-3">
                <Button
                  size="icon"
                  variant="outline"
                  className="border-primary-foreground/50 text-primary-foreground"
                  onClick={() => {
                    const text = "수능 탐구과목 AI 학습 앱 탐쌤을 추천해요!";
                    const url = window.location.origin;
                    const kakaoUrl = `https://story.kakao.com/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
                    window.open(kakaoUrl, "_blank", "width=500,height=600");
                    toast({
                      title: "카카오스토리로 이동합니다",
                      description: "공유 페이지가 새 창에서 열립니다.",
                    });
                  }}
                  data-testid="button-share-kakao"
                >
                  <SiKakaotalk className="w-5 h-5" />
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  className="border-primary-foreground/50 text-primary-foreground"
                  onClick={() => {
                    const url = encodeURIComponent(window.location.origin);
                    const quote = encodeURIComponent("수능 탐구과목 AI 학습 앱 탐쌤을 추천해요!");
                    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${quote}`, "_blank", "width=600,height=400");
                    toast({
                      title: "페이스북으로 이동합니다",
                      description: "공유 페이지가 새 창에서 열립니다.",
                    });
                  }}
                  data-testid="button-share-facebook"
                >
                  <SiFacebook className="w-5 h-5" />
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  className="border-primary-foreground/50 text-primary-foreground"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.origin);
                      toast({
                        title: "링크가 복사되었습니다",
                        description: "인스타그램 스토리에 붙여넣어 공유해보세요!",
                      });
                    } catch {
                      toast({
                        title: "복사 실패",
                        description: "브라우저에서 클립보드 접근이 허용되지 않았습니다.",
                        variant: "destructive",
                      });
                    }
                  }}
                  data-testid="button-share-instagram"
                >
                  <SiInstagram className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="py-12 px-4 bg-foreground text-background">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <img 
                src={logoImage} 
                alt="탐쌤 로고" 
                className="h-8 w-auto mb-4 brightness-0 invert"
                data-testid="img-footer-logo"
              />
              <p className="text-sm text-background/70">
                수능 사회탐구 AI 개인화 학습 앱
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">빠른 링크</h4>
              <ul className="space-y-2 text-sm text-background/70">
                <li><a href="#quiz-section" className="hover:text-background transition-colors">무료 체험</a></li>
                <li><a href="#download" className="hover:text-background transition-colors">사전 신청</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">문의</h4>
              <p className="text-sm text-background/70">
                support@tamsam.kr
              </p>
            </div>
          </div>
          <div className="border-t border-background/20 pt-8 text-center text-sm text-background/50">
            <p>&copy; 2024 탐쌤. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
