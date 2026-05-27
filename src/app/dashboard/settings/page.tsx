"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Settings, ShieldCheck, Download, Upload, Eye, EyeOff, Sparkles, User, Brain, AlertCircle, CheckCircle } from "lucide-react";
import { useMindVaultStore } from "../../../store/useMindVaultStore";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";

export default function SettingsPage() {
  const session = useMindVaultStore((state) => state.session);
  const login = useMindVaultStore((state) => state.login);
  const geminiApiKey = useMindVaultStore((state) => state.geminiApiKey);
  const setGeminiApiKey = useMindVaultStore((state) => state.setGeminiApiKey);
  const companionSettings = useMindVaultStore((state) => state.companionSettings);
  const updateCompanionSettings = useMindVaultStore((state) => state.updateCompanionSettings);

  const [profileName, setProfileName] = useState(session.name);
  const [profileEmail, setProfileEmail] = useState(session.email);
  const [apiKeyInput, setApiKeyInput] = useState(geminiApiKey);
  const [showApiKey, setShowApiKey] = useState(false);

  // Success states
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [apiSaveSuccess, setApiSaveSuccess] = useState(false);
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName || !profileEmail) return;
    
    // Updates name & email inside the Zustand store
    login(profileName, profileEmail);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    setGeminiApiKey(apiKeyInput);
    setApiSaveSuccess(true);
    setTimeout(() => setApiSaveSuccess(false), 3000);
  };

  // FULLY FUNCTIONAL JSON EXPORT SYSTEM
  const handleExportBackup = () => {
    try {
      const backupData = localStorage.getItem("mind-vault-storage");
      if (!backupData) return;

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(backupData);
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `mindvault_backup_${new Date().toISOString().split("T")[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      console.error("Backup compilation error:", e);
    }
  };

  // FULLY FUNCTIONAL JSON IMPORT SYSTEM
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError("");
    setImportSuccess(false);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        // Simple verification that this is indeed a mindvault backup
        if (parsed.state) {
          localStorage.setItem("mind-vault-storage", JSON.stringify(parsed));
          setImportSuccess(true);
          setTimeout(() => {
            window.location.reload(); // Reload page to update full Zustand memory context
          }, 1500);
        } else {
          setImportError("Invalid backup package. State node not detected.");
        }
      } catch (err) {
        setImportError("Failed to parse backup package. Verify file structure.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-8 pb-12 relative">
      <div className="ambient-glow w-[500px] h-[500px] bg-purple-primary/5 top-[-10%] right-[-10%] z-0" />
      <div className="ambient-glow w-[500px] h-[500px] bg-cyan-primary/5 bottom-[-15%] left-[-15%] z-0" />

      {/* Header */}
      <div className="flex flex-col gap-1 relative z-10">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Profile & System Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 font-light">
          Configure API credentials, modify operator identities, and manage encrypted database clusters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        
        {/* Profile configuration */}
        <Card variant="glass" className="p-6 flex flex-col gap-6">
          <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 border-b border-white/5 pb-3">
            <User className="w-4.5 h-4.5 text-purple-primary" />
            Operator Identity
          </h3>

          <form onSubmit={handleSaveProfile} className="flex flex-col gap-5">
            {saveSuccess && (
              <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-400 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Identity details saved successfully.
              </div>
            )}

            <Input
              label="Operator Name"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              required
            />

            <Input
              label="Operational Email Address"
              type="email"
              value={profileEmail}
              onChange={(e) => setProfileEmail(e.target.value)}
              required
            />

            <Button variant="primary" type="submit" className="w-full text-xs">
              Save Identity Settings
            </Button>
          </form>
        </Card>

        {/* Gemini API integration */}
        <Card variant="glass" className="p-6 flex flex-col gap-6">
          <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 border-b border-white/5 pb-3">
            <Brain className="w-4.5 h-4.5 text-cyan-primary" />
            Gemini Live Gateway
          </h3>

          <form onSubmit={handleSaveApiKey} className="flex flex-col gap-5">
            {apiSaveSuccess && (
              <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-400 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Gemini connection key configured.
              </div>
            )}

            <div className="flex flex-col gap-1.5 relative">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Google Gemini API Key
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full pl-4 pr-10 py-3 rounded-xl bg-white/[0.03] border border-white/8 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-primary focus:ring-2 focus:ring-purple-primary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3.5 top-3 text-slate-500 hover:text-white transition-colors"
                >
                  {showApiKey ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.01] border border-white/5 flex gap-2.5 items-start text-xs text-slate-400 leading-relaxed font-light">
              <AlertCircle className="w-5 h-5 text-cyan-primary shrink-0 mt-0.5" />
              <span>
                Configuring your own Gemini API Key switches the Chat Companion to direct live LLM pipelines. If left empty, Aura falls back to the local, offline-first empathetic AI engine (100% free of charge).
              </span>
            </div>

            <Button variant="cyan" type="submit" className="w-full text-xs">
              Configure Connection Key
            </Button>
          </form>
        </Card>

        {/* Database management JSON backup */}
        <Card variant="glass" className="p-6 lg:col-span-2 flex flex-col gap-6">
          <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 border-b border-white/5 pb-3">
            <Download className="w-4.5 h-4.5 text-purple-primary" />
            Local-First Database Custody
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="flex flex-col gap-4">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Export Node Sanctuary Backup</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Securely extract your entire emotional journal logs, vault packets, streak registers, and companion chat histories into a structured JSON backup. Keep this file locally on your system node.
              </p>
              <Button variant="outline" onClick={handleExportBackup} className="w-full text-xs flex items-center gap-2 justify-center">
                <Download className="w-4 h-4" /> Export mindvault_backup.json
              </Button>
            </div>

            <div className="flex flex-col gap-4 border-t md:border-t-0 md:border-l border-white/5 pt-6 md:pt-0 md:pl-8">
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Restore Node Sanctuary Backup</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Restore previously compressed mindvault backup clusters. Uploading a valid package automatically rebuilds your local state and updates your dashboard registers.
              </p>
              
              {importError && (
                <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-[10px] text-red-400 text-center">
                  {importError}
                </div>
              )}
              {importSuccess && (
                <div className="p-2.5 rounded-lg bg-green-500/10 border border-green-500/20 text-[10px] text-green-400 text-center flex items-center justify-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" /> Registry restored. Refreshing dashboard...
                </div>
              )}

              <div className="relative">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="hidden"
                  id="importBackupFile"
                />
                <label
                  htmlFor="importBackupFile"
                  className="w-full flex items-center justify-center gap-2 border border-dashed border-white/10 hover:border-purple-primary bg-white/[0.01] hover:bg-purple-primary/5 text-xs font-semibold py-3 px-4 rounded-xl text-slate-300 hover:text-white transition-all cursor-pointer text-center"
                >
                  <Upload className="w-4 h-4" /> Upload Sanctuary Backup
                </label>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Security validation */}
      <div className="relative z-10 mt-6 p-4 rounded-xl bg-white/[0.01] border border-white/5 flex items-center gap-3 text-xs text-slate-500 font-mono">
        <ShieldCheck className="w-5 h-5 text-cyan-primary shrink-0" />
        <span>Data custodian protocols comply with strict sandboxed criteria. All backup bundles operate locally.</span>
      </div>
    </div>
  );
}
