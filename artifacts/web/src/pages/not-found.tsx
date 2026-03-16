import { Link } from "wouter";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <Shell>
      <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
        <AlertCircle className="w-24 h-24 text-primary mb-8 animate-pulse" />
        <h1 className="font-display text-7xl text-white mb-4">404 <br/>OFFSIDE</h1>
        <p className="text-xl text-muted-foreground max-w-md mb-8">
          The page you're looking for is out of bounds. The referee has raised the flag.
        </p>
        <Link href="/">
          <Button size="lg" className="h-14 px-8 text-lg">Return to Pitch</Button>
        </Link>
      </div>
    </Shell>
  );
}
