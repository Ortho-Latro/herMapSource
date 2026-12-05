import { CheckCircle2, Mail, Send } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';

export function ContactPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.includes('@') || subject.trim().length < 3 || message.trim().length < 10) {
      setError('Please enter a valid email, a subject (min 3 characters), and a message (min 10 characters).');
      return;
    }

    setLoading(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: { email, subject, message },
      });
      setSubmitted(true);
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Your message has been sent to the የእሷMAP team.', 'success');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to send message right now.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid md:grid-cols-5 gap-8">
        <div className="md:col-span-2 space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-[#F2ECF8] text-[#542C78] text-xs font-bold uppercase">
            Contact Us
          </span>
          <h1 className="text-3xl font-bold text-[#24202B]">Get in Touch with የእሷMAP</h1>
          <p className="text-sm text-gray-600 leading-relaxed">
            Have questions about organization partnerships, platform accessibility, or general inquiries? Send us a message below.
          </p>
          <div className="hermap-card p-5 space-y-2 bg-[#F2ECF8]/50">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#542C78]">
              <Mail className="w-4 h-4" />
              <span>Need confidential incident support?</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Please do not submit sensitive personal incident details through the public contact form. Sign in to use the encrypted confidential reporting portal instead.
            </p>
          </div>
        </div>

        <div className="md:col-span-3 hermap-card p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-xl font-bold text-[#24202B]">Message Received</h2>
              <p className="text-sm text-gray-600">
                Thank you for reaching out. Our platform team has logged your inquiry.
              </p>
              <Button variant="secondary" onClick={() => setSubmitted(false)}>
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 text-sm">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="contact-email" className="hermap-label">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="hermap-input"
                />
              </div>
              <div>
                <label htmlFor="contact-subject" className="hermap-label">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Organization inquiry / General question"
                  className="hermap-input"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="hermap-label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message..."
                  className="hermap-input"
                />
              </div>
              <Button type="submit" loading={loading} className="w-full">
                <Send className="w-4 h-4" />
                Send Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
