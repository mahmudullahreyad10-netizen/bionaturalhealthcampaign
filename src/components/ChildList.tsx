import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { Child } from '../types.ts';
import { 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  ChevronRight, 
  ExternalLink,
  Loader2,
  X,
  Check,
  HeartPulse,
  Users,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import HealthRecordForm from './HealthRecordForm.tsx';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function ChildList() {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Child>>({});

  useEffect(() => {
    const q = query(collection(db, 'children'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Child[];
      setChildren(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'children');
    });

    return () => unsubscribe();
  }, []);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'children', id));
      setDeletingId(null);
    } catch (error: any) {
      handleFirestoreError(error, OperationType.DELETE, `children/${id}`);
      setDeletingId(null);
    }
  };

  const handleStartEdit = (child: Child) => {
    setEditingId(child.id!);
    setEditForm({ 
      name: child.name, 
      guardianName: child.guardianName, 
      mobileNumber: child.mobileNumber,
      status: child.status
    });
  };

  const handleSaveEdit = async (id: string) => {
    try {
      await updateDoc(doc(db, 'children', id), editForm);
      setEditingId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `children/${id}`);
    }
  };

  const filteredChildren = children.filter(child => 
    child.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    child.uniqueId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    child.mobileNumber.includes(searchTerm)
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold uppercase tracking-widest mb-3">
            <Users size={12} /> Database
          </div>
          <h1 className="text-4xl font-display font-extrabold text-slate-900 mb-1 tracking-tight">Records</h1>
          <p className="text-slate-500 text-lg">Browse and manage health assessments across the network.</p>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
          <input
            type="text"
            placeholder="Search name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-96 pl-14 pr-6 py-4 rounded-2xl border border-slate-200/60 bg-white/50 backdrop-blur-xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm font-medium"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="animate-spin text-blue-500" size={48} />
          <p className="text-slate-400 font-medium animate-pulse">Synchronizing database...</p>
        </div>
      ) : filteredChildren.length === 0 ? (
        <div className="bg-white rounded-[2rem] p-16 text-center border border-dashed border-slate-200 shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-4">
            <Search size={32} />
          </div>
          <p className="text-slate-500 text-xl font-medium mb-1">No matches found</p>
          <p className="text-slate-400">Try adjusting your search terms or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <AnimatePresence mode="popLayout">
            {filteredChildren.map((child, index) => (
              <motion.div
                layout
                key={child.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: Math.min(index * 0.05, 0.5) }}
                className={cn(
                  "bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.06)] transition-all duration-500 group relative",
                  editingId === child.id && "ring-2 ring-blue-500 bg-blue-50/20"
                )}
              >
                <div className="flex items-start gap-5">
                  <div className="w-16 h-16 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl flex items-center justify-center text-slate-400 font-bold text-2xl group-hover:from-blue-600 group-hover:to-blue-700 group-hover:text-white transition-all duration-500 shadow-inner shrink-0">
                    {child.name.charAt(0).toUpperCase()}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-display font-bold text-xl text-slate-900 truncate">
                        {child.name}
                      </h3>
                      <span className="text-[10px] font-black bg-slate-900 text-white px-2.5 py-1 rounded-lg uppercase tracking-wider shadow-sm">
                        {child.uniqueId}
                      </span>
                    </div>

                    {editingId === child.id ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                        <input
                          value={editForm.name}
                          onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                          className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/10"
                          placeholder="Child Name"
                        />
                        <input
                          value={editForm.mobileNumber}
                          onChange={e => setEditForm({ ...editForm, mobileNumber: e.target.value })}
                          className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/10"
                          placeholder="Contact"
                        />
                        <select
                          value={editForm.status}
                          onChange={e => setEditForm({ ...editForm, status: e.target.value as any })}
                          className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/10"
                        >
                          <option value="Active">Operational: Active</option>
                          <option value="Follow-up">Operational: Follow-up</option>
                          <option value="Archived">Historical: Archived</option>
                        </select>
                        <div className="flex gap-2">
                          <button onClick={() => handleSaveEdit(child.id!)} className="flex-1 bg-green-600 text-white rounded-xl text-sm font-bold active:scale-95 transition-transform py-2">Save</button>
                          <button onClick={() => setEditingId(null)} className="flex-1 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold active:scale-95 transition-transform py-2">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-slate-500 font-medium text-sm flex items-center gap-1.5 mb-4">
                          <User className="text-slate-300" size={14} />
                          {child.guardianName || 'No Guardian Listed'}
                          <span className="mx-1 opacity-30">•</span>
                          <span className="text-blue-500">{child.mobileNumber}</span>
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={cn(
                            "text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest border shadow-sm shrink-0",
                            child.status === 'Active' ? "bg-green-50 text-green-700 border-green-100" :
                            child.status === 'Follow-up' ? "bg-amber-50 text-amber-700 border-amber-100" :
                            "bg-slate-50 text-slate-500 border-slate-100"
                          )}>
                            {child.status}
                          </span>
                          {child.age !== undefined && (
                            <span className="text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest bg-blue-50 text-blue-700 border border-blue-100 shadow-sm shrink-0">
                              Age: {child.age}
                            </span>
                          )}
                          
                          <div className="flex items-center gap-2 ml-auto pt-2 sm:pt-0">
                            <button 
                              onClick={() => setSelectedChild(child)}
                              className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-black transition-all shadow-lg active:scale-95 flex items-center gap-2"
                            >
                              Assessment
                            </button>
                            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100">
                              <button 
                                onClick={() => handleStartEdit(child)}
                                className="p-2.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all active:scale-90"
                                title="Edit Record"
                              >
                                <Edit2 size={16} />
                              </button>
                              {deletingId === child.id ? (
                                <div className="flex items-center gap-1 animate-in fade-in slide-in-from-right-2 duration-300">
                                  <button 
                                    onClick={() => handleDelete(child.id!)}
                                    className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-[10px] font-bold"
                                  >
                                    Confirm
                                  </button>
                                  <button 
                                    onClick={() => setDeletingId(null)}
                                    className="p-1.5 text-slate-400 hover:text-slate-600"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              ) : (
                                <button 
                                  onClick={() => setDeletingId(child.id!)}
                                  className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all active:scale-90"
                                  title="Delete Record"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Detail Modal / Slide-over */}
      {selectedChild && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            onClick={() => setSelectedChild(null)}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-5xl bg-white rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.25)] overflow-hidden max-h-[90vh] flex flex-col border border-white"
          >
            <div className="p-8 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-xl z-10">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-200">
                  <HeartPulse size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-display font-extrabold text-slate-900 leading-tight">{selectedChild.name}</h2>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assessment ID: {selectedChild.uniqueId}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedChild(null)}
                className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-400 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-10 bg-[#F8FAFC]/50">
              <HealthRecordForm childId={selectedChild.id!} />
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

