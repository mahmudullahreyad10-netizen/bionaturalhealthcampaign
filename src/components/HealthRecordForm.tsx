import React, { useState, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  onSnapshot, 
  orderBy, 
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { HealthRecord } from '../types.ts';
import { 
  Plus, 
  History, 
  Activity, 
  Scale, 
  Ruler, 
  FileText,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  Minus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

interface Props {
  childId: string;
}

export default function HealthRecordForm({ childId }: Props) {
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({
    height: '',
    weight: '',
    nutritionStatus: 'Normal' as 'Normal' | 'Underweight' | 'Overweight',
    concerns: '',
    recommendations: '',
    nextVisitDate: '',
  });

  useEffect(() => {
    const q = query(
      collection(db, 'children', childId, 'healthRecords'),
      orderBy('visitDate', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as HealthRecord[];
      setRecords(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `children/${childId}/healthRecords`);
    });

    return () => unsubscribe();
  }, [childId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const record = {
        visitDate: serverTimestamp(),
        height: parseFloat(formData.height),
        weight: parseFloat(formData.weight),
        nutritionStatus: formData.nutritionStatus,
        concerns: formData.concerns.split(',').map(c => c.trim()).filter(Boolean),
        recommendations: formData.recommendations,
        nextVisitDate: Timestamp.fromDate(new Date(formData.nextVisitDate || Date.now() + 30 * 24 * 60 * 60 * 1000)),
      };

      await addDoc(collection(db, 'children', childId, 'healthRecords'), record);
      setShowAdd(false);
      setFormData({
        height: '',
        weight: '',
        nutritionStatus: 'Normal',
        concerns: '',
        recommendations: '',
        nextVisitDate: '',
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `children/${childId}/healthRecords`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <History className="text-blue-500" size={20} />
          Health History
        </h3>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          {showAdd ? 'Cancel' : (
            <>
              <Plus size={16} />
              Add Assessment
            </>
          )}
        </button>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4 mb-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 flex items-center gap-1 uppercase">
                    <Ruler size={12} /> Height (cm)
                  </label>
                  <input
                    required type="number" step="0.1" value={formData.height}
                    onChange={e => setFormData({ ...formData, height: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 flex items-center gap-1 uppercase">
                    <Scale size={12} /> Weight (kg)
                  </label>
                  <input
                    required type="number" step="0.1" value={formData.weight}
                    onChange={e => setFormData({ ...formData, weight: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border text-sm"
                  />
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-500 flex items-center gap-1 uppercase">
                    <Activity size={12} /> Nutrition Status
                  </label>
                  <select
                    value={formData.nutritionStatus}
                    onChange={e => setFormData({ ...formData, nutritionStatus: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border text-sm bg-white"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Underweight">Underweight</option>
                    <option value="Overweight">Overweight</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 flex items-center gap-1 uppercase">
                  <AlertCircle size={12} /> Concerns (comma separated)
                </label>
                <input
                  type="text" value={formData.concerns}
                  onChange={e => setFormData({ ...formData, concerns: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border text-sm"
                  placeholder="e.g. Cough, Appetite, Sleep"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 flex items-center gap-1 uppercase">
                  <FileText size={12} /> Recommendations
                </label>
                <textarea
                  value={formData.recommendations}
                  onChange={e => setFormData({ ...formData, recommendations: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border text-sm resize-none h-20"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all">
                  Save Assessment
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {records.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            No health records yet. Add the first assessment.
          </div>
        ) : (
          records.map((record) => (
            <div key={record.id} className="bg-white border rounded-2xl p-5 hover:border-blue-200 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-600">
                  {record.visitDate instanceof Timestamp ? format(record.visitDate.toDate(), 'PPP') : 'Draft'}
                </div>
                <div className="flex gap-4">
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Height</p>
                    <p className="text-sm font-bold text-slate-900">{record.height} cm</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Weight</p>
                    <p className="text-sm font-bold text-slate-900">{record.weight} kg</p>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2">Nutrition & Concerns</p>
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      record.nutritionStatus === 'Normal' ? 'bg-green-100 text-green-700' :
                      record.nutritionStatus === 'Underweight' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {record.nutritionStatus}
                    </span>
                    {record.concerns.map((c, i) => (
                      <span key={i} className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2">Recommendations</p>
                  <p className="text-sm text-slate-600 italic">"{record.recommendations || 'None provided'}"</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
