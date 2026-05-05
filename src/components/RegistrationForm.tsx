import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { CheckCircle2, UserPlus, Phone, User, Calendar, Tag, Loader2, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  onComplete: () => void;
}

export default function RegistrationForm({ onComplete }: Props) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    guardianName: '',
    mobileNumber: '',
    age: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other',
  });

  const generateUniqueId = () => {
    const prefix = 'HC-';
    const random = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}${Date.now().toString().slice(-4)}${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const childData: any = {
        name: formData.name,
        mobileNumber: formData.mobileNumber,
        gender: formData.gender,
        registrationDate: serverTimestamp(),
        status: 'Active',
        uniqueId: generateUniqueId(),
        ownerId: auth.currentUser?.uid,
        ownerEmail: auth.currentUser?.email,
      };

      if (formData.guardianName) childData.guardianName = formData.guardianName;
      if (formData.age) childData.age = parseInt(formData.age);

      await addDoc(collection(db, 'children'), childData);
      setSuccess(true);
      setTimeout(() => {
        onComplete();
      }, 2000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'children');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-in fade-in zoom-in duration-300">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 size={48} />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Registration Successful!</h2>
        <p className="text-slate-600">The child record has been added to the database.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-12 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
          <UserPlus size={14} /> New Entry
        </div>
        <h1 className="text-4xl font-display font-extrabold text-slate-900 mb-3 tracking-tight">Registration</h1>
        <p className="text-slate-500 text-lg">Securely capture child information for the upcoming health camp assessment.</p>
      </div>

      <motion.form 
        onSubmit={handleSubmit}
        className="bg-white/80 backdrop-blur-xl p-10 rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.06)] border border-white/60 space-y-8 relative overflow-hidden"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="absolute top-0 left-0 w-2 h-full bg-blue-600" />
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Child Name */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-800 flex items-center gap-2 px-1">
              <User size={16} className="text-blue-500" />
              Full Name
            </label>
            <input
              required
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-5 py-4 rounded-2xl border border-slate-200/60 bg-white/50 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-medium placeholder:text-slate-300"
              placeholder="John Doe"
            />
          </div>

          {/* Age */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-800 flex items-center gap-2 px-1">
              <Calendar size={16} className="text-blue-500" />
              Age
            </label>
            <input
              type="number"
              min="0"
              max="120"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="w-full px-5 py-4 rounded-2xl border border-slate-200/60 bg-white/50 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-medium placeholder:text-slate-300"
              placeholder="Years (Optional)"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Guardian Name */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-800 flex items-center gap-2 px-1">
              <UserPlus size={16} className="text-blue-500" />
              Guardian Name
            </label>
            <input
              type="text"
              value={formData.guardianName}
              onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
              className="w-full px-5 py-4 rounded-2xl border border-slate-200/60 bg-white/50 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-medium placeholder:text-slate-300"
              placeholder="Parent/Guardian (Optional)"
            />
          </div>

          {/* Mobile Number */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-800 flex items-center gap-2 px-1">
              <Phone size={16} className="text-blue-500" />
              Contact Number
            </label>
            <input
              required
              type="tel"
              value={formData.mobileNumber}
              onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
              className="w-full px-5 py-4 rounded-2xl border border-slate-200/60 bg-white/50 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all font-medium placeholder:text-slate-300"
              placeholder="01XXX-XXXXXX"
            />
          </div>
        </div>

        {/* Gender Selection */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-800 flex items-center gap-2 px-1">
            <Tag size={16} className="text-blue-500" />
            Gender
          </label>
          <div className="flex gap-4 p-1.5 bg-slate-50 rounded-2xl border border-slate-200/40">
            {(['Male', 'Female', 'Other'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setFormData({ ...formData, gender: g })}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all duration-300 ${
                  formData.gender === g
                    ? 'bg-white text-blue-600 shadow-md ring-1 ring-slate-200'
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-6">
          <button
            disabled={loading}
            type="submit"
            className="w-full py-5 bg-slate-900 text-white rounded-[1.25rem] font-bold text-lg hover:bg-black transition-all shadow-2xl shadow-slate-200 disabled:opacity-50 disabled:scale-100 active:scale-[0.98] flex items-center justify-center gap-3 group"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              <>
                Confirm Registration
                <ChevronRight className="group-hover:translate-x-1 transition-transform" size={20} />
              </>
            )}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
