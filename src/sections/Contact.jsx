import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { personalInfo as defaultInfo } from "../data/portfolioData";

const GithubIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const Contact = ({ personalInfo: dynamicInfo }) => {
  const personalInfo = dynamicInfo || defaultInfo;
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const validate = () => {
    const tempErrors = {};
    if (!formData.name.trim()) tempErrors.name = "Name is required";
    if (!formData.email.trim()) {
      tempErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Invalid email address";
    }
    if (!formData.subject.trim()) tempErrors.subject = "Subject is required";
    if (!formData.message.trim()) tempErrors.message = "Message is required";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    
    fetch("/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(formData)
    })
      .then(res => res.json())
      .then(data => {
        setIsSubmitting(false);
        if (data.success) {
          setSubmitSuccess(true);
          setFormData({ name: "", email: "", subject: "", message: "" });
          setTimeout(() => setSubmitSuccess(false), 5000);
        } else {
          alert("Error sending message: " + (data.error || "Please try again."));
        }
      })
      .catch(err => {
        console.error("Message submit API error:", err);
        setIsSubmitting(false);
        alert("Failed to submit message to the backend SQLite database.");
      });
  };

  return (
    <section id="contact" className="py-24 relative overflow-hidden bg-radial-glow">
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-accent-purple/5 filter blur-[90px] pointer-events-none animate-pulse-slow" />
      <div className="absolute top-10 left-10 w-80 h-80 rounded-full bg-accent-blue/5 filter blur-[90px] pointer-events-none animate-pulse-slow" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Title */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-extrabold mb-3 tracking-tight text-slate-900 dark:text-white"
          >
            Get In <span className="text-gradient">Touch</span>
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-20 h-1 bg-gradient-to-r from-accent-blue to-accent-purple mx-auto rounded-full"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Grid: Contact Information Cards */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 space-y-6"
          >
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 font-sans">
              Contact Information
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8">
              Feel free to reach out directly using the contacts below, or drop a message via the form. I'll get back to you as soon as possible!
            </p>

            <div className="space-y-4">
              
              {/* Email details */}
              <div className="flex items-center gap-4 p-4 rounded-xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card">
                <div className="w-10 h-10 rounded-xl bg-accent-blue/10 border border-accent-blue/15 text-accent-blue flex items-center justify-center">
                  <Mail className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide block">
                    Email
                  </span>
                  <a
                    href={`mailto:${personalInfo.email}`}
                    className="text-slate-700 dark:text-slate-200 text-sm font-semibold hover:text-accent-blue dark:hover:text-accent-blue transition-colors font-mono"
                  >
                    {personalInfo.email}
                  </a>
                </div>
              </div>

              {/* Phone details */}
              <div className="flex items-center gap-4 p-4 rounded-xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card">
                <div className="w-10 h-10 rounded-xl bg-accent-purple/10 border border-accent-purple/15 text-accent-purple flex items-center justify-center">
                  <Phone className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide block">
                    Phone
                  </span>
                  <a
                    href={`tel:${personalInfo.phone.replace(/\s+/g, '')}`}
                    className="text-slate-700 dark:text-slate-200 text-sm font-semibold hover:text-accent-purple dark:hover:text-accent-purple transition-colors font-mono"
                  >
                    {personalInfo.phone}
                  </a>
                </div>
              </div>

              {/* Location details */}
              <div className="flex items-center gap-4 p-4 rounded-xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card">
                <div className="w-10 h-10 rounded-xl bg-accent-indigo/10 border border-accent-indigo/15 text-accent-indigo flex items-center justify-center">
                  <MapPin className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide block">
                    Location
                  </span>
                  <span className="text-slate-700 dark:text-slate-200 text-sm font-semibold">
                    {personalInfo.location}
                  </span>
                </div>
              </div>

            </div>

            {/* Social media connections */}
            <div className="pt-6">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-4">
                Connect with me
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={personalInfo.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-xl glass-panel border border-lightBg-border dark:border-darkBg-border hover:border-accent-blue text-slate-400 hover:text-accent-blue flex items-center justify-center transition-all hover:-translate-y-0.5"
                  aria-label="LinkedIn Profile Link"
                >
                  <LinkedinIcon className="w-4.5 h-4.5" />
                </a>
                <a
                  href={personalInfo.github}
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-xl glass-panel border border-lightBg-border dark:border-darkBg-border hover:border-accent-purple text-slate-400 hover:text-accent-purple flex items-center justify-center transition-all hover:-translate-y-0.5"
                  aria-label="GitHub Profile Link"
                >
                  <GithubIcon className="w-4.5 h-4.5" />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Grid: Form details */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              className="p-8 rounded-2xl glass-panel border border-lightBg-border dark:border-darkBg-border glow-card space-y-6 relative overflow-hidden"
            >
              {/* Form elements input grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Name */}
                <div className="flex flex-col">
                  <label htmlFor="name" className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`px-4 py-3 rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border ${
                      errors.name ? "border-red-500/50 focus:border-red-500" : "border-lightBg-border dark:border-darkBg-border focus:border-accent-indigo"
                    } text-slate-800 dark:text-slate-100 outline-none text-sm transition-all focus:ring-1 focus:ring-accent-indigo/15`}
                    placeholder="Enter your name"
                  />
                  {errors.name && <span className="text-red-500 text-xs mt-1.5 font-mono">{errors.name}</span>}
                </div>

                {/* Email */}
                <div className="flex flex-col">
                  <label htmlFor="email" className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`px-4 py-3 rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border ${
                      errors.email ? "border-red-500/50 focus:border-red-500" : "border-lightBg-border dark:border-darkBg-border focus:border-accent-indigo"
                    } text-slate-800 dark:text-slate-100 outline-none text-sm transition-all focus:ring-1 focus:ring-accent-indigo/15`}
                    placeholder="name@example.com"
                  />
                  {errors.email && <span className="text-red-500 text-xs mt-1.5 font-mono">{errors.email}</span>}
                </div>

              </div>

              {/* Subject */}
              <div className="flex flex-col">
                <label htmlFor="subject" className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  className={`px-4 py-3 rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border ${
                    errors.subject ? "border-red-500/50 focus:border-red-500" : "border-lightBg-border dark:border-darkBg-border focus:border-accent-indigo"
                  } text-slate-800 dark:text-slate-100 outline-none text-sm transition-all focus:ring-1 focus:ring-accent-indigo/15`}
                  placeholder="What is this regarding?"
                />
                {errors.subject && <span className="text-red-500 text-xs mt-1.5 font-mono">{errors.subject}</span>}
              </div>

              {/* Message */}
              <div className="flex flex-col">
                <label htmlFor="message" className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  value={formData.message}
                  onChange={handleInputChange}
                  className={`px-4 py-3 rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border ${
                    errors.message ? "border-red-500/50 focus:border-red-500" : "border-lightBg-border dark:border-darkBg-border focus:border-accent-indigo"
                  } text-slate-800 dark:text-slate-100 outline-none text-sm transition-all resize-none focus:ring-1 focus:ring-accent-indigo/15`}
                  placeholder="Enter details about your inquiry..."
                />
                {errors.message && <span className="text-red-500 text-xs mt-1.5 font-mono">{errors.message}</span>}
              </div>

              {/* Submit button details */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-gradient-to-r from-accent-indigo to-accent-purple text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-accent-indigo/20 transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-5 h-5 rounded-full border-2 border-white/35 border-t-white animate-spin" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    <Send className="w-4.5 h-4.5" />
                    Send Message
                  </>
                )}
              </button>

              {/* Validation Success Banner overlay */}
              <AnimatePresence>
                {submitSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute inset-0 bg-lightBg-deep/95 dark:bg-darkBg-deep/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20"
                  >
                    <CheckCircle className="w-14 h-14 text-emerald-500 mb-4 animate-bounce" />
                    <h4 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
                      Message Sent Successfully!
                    </h4>
                    <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm">
                      Thank you for contacting me. I will review your message and reply via email shortly!
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

            </form>
          </motion.div>

        </div>

      </div>
    </section>
  );
};

export default Contact;
