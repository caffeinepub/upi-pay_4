import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  CreditCard,
  History,
  Lock,
  QrCode,
  Shield,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const features = [
  {
    icon: CreditCard,
    title: "UPI ID Management",
    description:
      "Create and manage your personal UPI ID for instant money transfers to anyone.",
  },
  {
    icon: Zap,
    title: "Bill Payments",
    description:
      "Pay all your bills — electricity, mobile, DTH, and more with a single tap.",
  },
  {
    icon: History,
    title: "Transaction History",
    description:
      "Track every payment with detailed history, filters, and exportable records.",
  },
  {
    icon: Shield,
    title: "Security First",
    description:
      "Bank-grade encryption and multi-factor authentication to protect your money.",
  },
];

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-primary shadow-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative w-8 h-8">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-400 via-white to-green-500 opacity-90" />
              <Zap className="absolute inset-0 m-auto w-4 h-4 text-primary" />
            </div>
            <span className="text-white font-bold text-xl tracking-tight">
              UPI Pay
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            {["Personal", "Business", "Features", "Security"].map((item) => (
              <span key={item} className="text-white/80 text-sm font-medium">
                {item}
              </span>
            ))}
          </nav>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="bg-white text-primary hover:bg-white/90 font-semibold text-sm px-5"
            data-ocid="landing.get_started.primary_button"
          >
            {isLoggingIn ? "Connecting..." : "Get Started"}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section
        className="relative flex-shrink-0 min-h-[600px] flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage:
            "url('/assets/generated/upi-hero-bg.dim_1400x700.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/75 to-secondary/80" />
        <div className="relative z-10 text-center max-w-4xl mx-auto px-6 py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-white/90 text-sm font-medium">
                Trusted by 10M+ users across India
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
              Instant, Secure
              <span className="block text-blue-200">UPI Payments</span>
            </h1>
            <p className="text-white/80 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
              Send money, pay bills, and manage your finances with the fastest
              UPI payment experience — secured with bank-grade encryption.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={login}
                disabled={isLoggingIn}
                className="bg-white text-primary hover:bg-white/90 font-bold text-base px-8 h-12 shadow-lg"
                data-ocid="hero.get_started.primary_button"
              >
                {isLoggingIn ? "Connecting..." : "Get Started"}
                <ChevronRight className="ml-1 w-4 h-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/50 text-white bg-white/10 hover:bg-white/20 font-semibold text-base px-8 h-12 backdrop-blur-sm"
                data-ocid="hero.scan_qr.secondary_button"
              >
                <QrCode className="mr-2 w-4 h-4" />
                Scan QR to Pay
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-background py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything you need for seamless payments
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Powerful features designed to make your payment experience fast,
              safe, and effortless.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                className="bg-card rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-shadow border border-border"
              >
                <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="bg-accent/60 py-12 px-6">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-10 items-center">
          {[
            { icon: Shield, label: "256-bit SSL Encryption" },
            { icon: Lock, label: "RBI Compliant" },
            { icon: Zap, label: "Instant Transfers" },
            { icon: History, label: "24/7 Support" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <span className="font-medium text-foreground text-sm">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-white py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="relative w-7 h-7">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-400 via-white to-green-500" />
                  <Zap className="absolute inset-0 m-auto w-3.5 h-3.5 text-primary" />
                </div>
                <span className="font-bold text-lg">UPI Pay</span>
              </div>
              <p className="text-white/60 text-sm leading-relaxed">
                India's most trusted UPI payment platform.
              </p>
            </div>
            {[
              {
                heading: "Product",
                links: ["Personal", "Business", "Features", "Pricing"],
              },
              {
                heading: "Company",
                links: ["About", "Blog", "Careers", "Contact"],
              },
              {
                heading: "Legal",
                links: ["Privacy Policy", "Terms of Service", "Security"],
              },
            ].map((col) => (
              <div key={col.heading}>
                <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">
                  {col.heading}
                </h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <span className="text-white/60 text-sm">{link}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-white/50 text-sm">
              &copy; {new Date().getFullYear()} UPI Pay. All rights reserved.
            </p>
            <p className="text-white/50 text-sm">
              Built with ❤️ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/70 hover:text-white transition-colors underline underline-offset-2"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
