import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button, Field, Input } from "../components/ui";
import { LobbyButton, LobbyCheckbox, LobbyLabel, LobbyLink, LobbyScreen, LOBBY_FIELD } from "../components/LobbyAuth";
import logoSrc from "../assets/alfon-logo.png";
import heroBg from "../assets/lobby-bg.jpg";

const STATS = [
  ["Higher", "Guest satisfaction"],
  ["Smarter", "Operations"],
  ["More", "Memorable stays"],
];

export function LogoMark({ className = "mx-auto h-9 w-[168px]", color = "#1A1A1A" }: { className?: string; color?: string }) {
  return (
    <div
      role="img"
      aria-label="ALFON"
      className={className}
      style={{
        backgroundColor: color,
        WebkitMaskImage: `url(${logoSrc})`,
        maskImage: `url(${logoSrc})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** email first, then set a password. */
export function AccountSetup({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<"email" | "password">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  const continueEmail = () => {
    if (!validEmail(email)) {
      setError("Enter a valid work email.");
      return;
    }
    setError("");
    setStep("password");
  };

  const setAccountPassword = () => {
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    onDone();
  };

  const copy = step === "password" ? "Set a password for this account." : "";

  const fields = (
    <>
      {step === "email" ? (
        <Field label="Work email" className="mt-5">
          <Input
            type="email"
            autoComplete="username"
            value={email}
            placeholder="you@company.com"
            onChange={(e) => { setEmail(e.target.value); setError(""); }}
          />
        </Field>
      ) : (
        <>
          <Field label="Password" className="mt-5">
            <Input
              type="password"
              autoComplete="new-password"
              value={password}
              placeholder="At least 8 characters"
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
            />
          </Field>
          <Field label="Confirm password" className="mt-4">
            <Input
              type="password"
              autoComplete="new-password"
              value={confirm}
              placeholder="Re-enter your password"
              onChange={(e) => { setConfirm(e.target.value); setError(""); }}
            />
          </Field>
        </>
      )}

      {error && <p className="mt-3 text-center text-[12.5px] font-medium text-danger">{error}</p>}

      <Button type="submit" className="mt-5 w-full">
        {step === "email" ? "Continue" : "Set password"} <ArrowRight className="h-4 w-4" />
      </Button>

      {step === "password" && (
        <Button
          type="button"
          variant="ghost"
          className="mt-2 w-full"
          onClick={() => { setStep("email"); setPassword(""); setConfirm(""); setError(""); }}
        >
          Use a different email
        </Button>
      )}
    </>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (step === "email") continueEmail();
        else setAccountPassword();
      }}
    >
      {copy && <p className="text-center text-[14px] leading-relaxed text-ink-secondary">{copy}</p>}
      {fields}
    </form>
  );
}

function idOk(value: string) {
  return validEmail(value) || value.replace(/\D/g, "").length >= 8;
}

/** phone sign-in on the lobby photo */
export function MobileSignIn({ onDone }: { onDone: () => void }) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keep, setKeep] = useState(true);
  const [forgot, setForgot] = useState(false);
  const [error, setError] = useState("");

  const signIn = () => {
    if (!idOk(id)) {
      setError("Enter your email or phone number.");
      return;
    }
    if (!password.trim()) {
      setError("Enter your password.");
      return;
    }
    onDone();
  };

  const errorLine = error && <p className="mt-4 text-center text-[13px] font-medium text-[#FF8A6B]">{error}</p>;

  return forgot ? (
    <LobbyScreen title="Reset password">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!idOk(id)) {
            setError("Enter your email or phone number.");
            return;
          }
          setError("");
          setForgot(false);
        }}
      >
        <p className="mb-5 text-center text-[14px] leading-relaxed text-white/75">We will send a reset link to this email or number.</p>
        <LobbyLabel htmlFor="reset-id">Email or phone number</LobbyLabel>
        <input id="reset-id" value={id} onChange={(e) => { setId(e.target.value); setError(""); }} placeholder="you@hotel.com" className={LOBBY_FIELD} />
        {errorLine}
        <LobbyButton type="submit" className="mt-6">Send reset link</LobbyButton>
        <button type="button" onClick={() => { setForgot(false); setError(""); }} className="mt-4 w-full text-center text-[13.5px] font-medium text-white/70 hover:text-white">
          Back to sign in
        </button>
      </form>
    </LobbyScreen>
  ) : (
    <LobbyScreen title="Sign in">
      <form onSubmit={(e) => { e.preventDefault(); signIn(); }}>
        <LobbyLabel htmlFor="signin-id">Email or phone number</LobbyLabel>
        <input id="signin-id" value={id} onChange={(e) => { setId(e.target.value); setError(""); }} placeholder="you@hotel.com" autoComplete="username" className={LOBBY_FIELD} />

        <div className="mt-5">
          <LobbyLabel htmlFor="signin-password">Password</LobbyLabel>
          <div className="relative">
            <input
              id="signin-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              placeholder="Your password"
              autoComplete="current-password"
              className={`${LOBBY_FIELD} pr-12`}
            />
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((v) => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white">
              {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <LobbyCheckbox checked={keep} onChange={setKeep}>Keep me signed in</LobbyCheckbox>
          <span className="shrink-0 text-[13.5px]"><LobbyLink onClick={() => { setForgot(true); setError(""); }}>Forgot password?</LobbyLink></span>
        </div>
        {errorLine}
        <LobbyButton type="submit" className="mt-6">Sign in</LobbyButton>
      </form>
    </LobbyScreen>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const done = () => navigate("/home");
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => setWide(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="h-full bg-[#F6F4F0]">
      {!wide && (
      <div className="relative h-full">
        <MobileSignIn onDone={done} />
      </div>
      )}

      {wide && (
      <div className="flex h-full">
        <section className="relative h-full w-[46%] overflow-hidden">
          <img src={heroBg} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "50% 62%" }} />
          <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />
          <div className="relative flex h-full flex-col justify-between px-12 py-10 font-sans font-thin text-white xl:px-16 xl:py-14">
            <div className="max-w-[440px] pt-2">
              <p className="text-[15px] font-thin leading-relaxed text-white/90">
                Hospitality intelligence
                <br />
                for a more human tomorrow
              </p>
              <div className="mt-7 h-px w-10 bg-white/70" />
              <h1 className="mt-6 font-sans text-[42px] font-thin leading-[1.12] xl:text-[52px]">
                AI that elevates
                <br />
                every stay.
              </h1>
            </div>
            <div className="flex max-w-[480px] pb-2">
              {STATS.map(([title, detail], i) => (
                <div key={title} className={`min-w-0 flex-1 ${i > 0 ? "border-l border-white/50 pl-5" : ""} ${i < STATS.length - 1 ? "pr-5" : ""}`}>
                  <div className="text-[13px] font-thin leading-snug">{title}</div>
                  <div className="mt-1 text-[13px] font-thin leading-snug text-white/80">{detail}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative flex h-full flex-1 items-center justify-center overflow-hidden bg-white px-5 py-6">
          <div className="relative w-full max-w-[320px]">
            <LogoMark className="mx-auto h-14 w-[240px]" />
            <p className="mx-auto mt-4 max-w-[300px] text-center text-[14px] leading-relaxed text-ink-secondary">
              Hospitality intelligence to create extraordinary guest experiences.
            </p>
            <div className="mt-6">
              <AccountSetup onDone={done} />
            </div>
            <p className="mt-5 text-balance text-center text-[12.5px] text-ink-tertiary">
              By continuing, you agree to our <span className="font-medium text-ink underline">Terms of Service</span> and <span className="font-medium text-ink underline">Privacy Policy</span>.
            </p>
          </div>
        </section>
      </div>
      )}
    </div>
  );
}
