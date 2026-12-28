import React, { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep diagnostics useful without dumping user data or a full component tree.
    console.error("[HalalCheck UI]", error.name || "RenderError", info.componentStack?.slice(0, 1200));
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    const lang = document.documentElement.lang;
    const copy = lang === "fr"
      ? {
          title: "Une erreur est survenue",
          body: "L’application n’a pas pu afficher cette page. Rechargez-la pour réessayer.",
          retry: "Recharger l’application",
        }
      : lang === "en"
      ? {
          title: "Something went wrong",
          body: "This page could not be displayed. Reload the app to try again.",
          retry: "Reload app",
        }
      : {
          title: "حدث خطأ غير متوقع",
          body: "تعذّر عرض هذه الصفحة. أعد تحميل التطبيق للمحاولة من جديد.",
          retry: "إعادة تحميل التطبيق",
        };

    return (
      <main dir={lang === "ar" ? "rtl" : "ltr"} className="flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
        <section className="w-full max-w-md rounded-3xl border bg-card p-7 text-center shadow-xl">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-2xl">!</div>
          <h1 className="text-xl font-bold">{copy.title}</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{copy.body}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 min-h-12 w-full rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground transition hover:opacity-90"
          >
            {copy.retry}
          </button>
        </section>
      </main>
    );
  }
}
