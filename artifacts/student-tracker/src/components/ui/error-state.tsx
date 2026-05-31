import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ title = "Something went wrong", message = "An error occurred while loading data.", onRetry }: ErrorStateProps) {
  return (
    <Card className="w-full max-w-md mx-auto my-8 border-destructive/20 bg-destructive/5">
      <CardContent className="flex flex-col items-center justify-center p-8 text-center">
        <AlertCircle className="h-10 w-10 text-destructive mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground mb-6">{message}</p>
        {onRetry && (
          <Button variant="outline" onClick={onRetry} className="border-destructive/30 hover:bg-destructive/10">
            Try Again
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
