import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || "Unknown error" };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        gap: "16px",
        padding: "32px",
      }}>
        <div style={{
          width: "64px",
          height: "64px",
          borderRadius: "16px",
          backgroundColor: "rgba(248, 113, 113, 0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "32px",
        }}>
          !
        </div>
        <h2 style={{ fontSize: "18px", fontWeight: "bold" }}>Something went wrong</h2>
        <p style={{
          fontSize: "14px",
          color: "#555568",
          textAlign: "center",
          maxWidth: "400px",
        }}>
          {this.state.message}
        </p>
        <button
          onClick={function() { window.location.reload(); }}
          style={{
            padding: "12px 24px",
            borderRadius: "12px",
            backgroundColor: "#16161f",
            border: "1px solid rgba(255,255,255,0.06)",
            color: "#eaeaf0",
            fontSize: "14px",
            cursor: "pointer",
          }}
        >
          Reload
        </button>
      </div>
    );
  }
}
