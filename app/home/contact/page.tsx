"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle } from "lucide-react";
import { sendContactMail } from "./actions";
import { contactForm } from "@/lib/Input-Validation";
import { Note } from "@/components/note";

const ContactPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const zodValidation = contactForm.safeParse({
          name : name,
          email : email,
          message : message,
    });

    if (zodValidation.success) {

      try {
      await sendContactMail(name, email, message);
      } catch (error) {
        console.error("Error sending contact mail:", error);
        return;
      }
      setSubmitted(true);

      setName("");
      setEmail("");
      setMessage("");

      } else {  
        setError(JSON.parse(zodValidation.error.message)[0].message);
      }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      {/* Header */}
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-semibold">Contact</h1>
        <p className="mt-2 text-muted-foreground">
          Feel free to reach out to us using the form below
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        {/* Info Section */}
        <div className="space-y-4">
          <h2 className="text-2xl font-medium">Get in touch</h2>
          <p className="text-muted-foreground">
            Do you have questions, feedback, or a request?  
            Fill out the contact form and we’ll get back to you as soon as possible.
          </p>
          <p className="text-sm text-muted-foreground">
            All fields marked are required.
          </p>
        </div>

        {/* Form Section */}
        <Card className="border-muted">
          <CardHeader>
            <CardTitle>Contact form</CardTitle>
            <CardDescription>
              Please provide your details and message
            </CardDescription>
          </CardHeader>

          <CardContent>
            {submitted ? (
              <Alert>
                <CheckCircle className="h-5 w-5" />
                <AlertTitle>Message sent</AlertTitle>
                <AlertDescription>
                  Thank you for contacting us. We will respond shortly.
                </AlertDescription>
              </Alert>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <Label htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="min-h-[120px]"
                  />
                </div>


                <Button type="submit" className="w-full">
                  Send message
                </Button>
                {error && (
                          <div className="flex-1">
                            <Note type="error">{error}</Note>
                          </div>
                        )}
              </form>
              
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ContactPage;