"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

type Props ={
    switchToLogin: () => void;
}

export function EmailVerificationNotice({switchToLogin}: Props) {
  return (
    <div className="flex justify-center items-center min-h-[60vh] p-4">
      <Card className="max-w-md w-full text-center">
        <CardHeader>
          <div className="flex justify-center mb-2">
            <Mail className="h-10 w-10 text-primary" />
          </div>
          <CardTitle>Bitte bestätige deine E-Mail</CardTitle>
          <CardDescription>
            Wir haben dir eine Bestätigungs-E-Mail gesendet.<br />
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-4 space-y-3">
          <p className="text-sm text-muted-foreground">
            Öffne dein Postfach und klicke auf den Bestätigungslink, um fortzufahren.
          </p>

          <Button onClick={switchToLogin} variant="outline" className="w-full">
            Zum Login
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}