import React, { useState, useRef } from 'react';
import { Camera, Image, Upload, X, Trash2, Calendar, MessageCircle, ChevronLeft, ArrowLeft } from 'lucide-react';
import { Astronaut, Planet } from './zeno/Art';

export default function PhotoDiary({userData, onUpdateUser, onBack}) {
  const [showAdd, setShowAdd] = useState(false);
  const [newPhoto, setNewPhoto] = useState({ image: null, caption: '', date: new Date().toISOString() });
  const [viewPhoto, setViewPhoto] = useState(null);
  const [fileError, setFileError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInputRef = useRef(null);

  const photoDiary = userData.photoDiary || [];

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file && !file.type.startsWith('image/')) {
      setFileError('Please choose an image file');
      return;
    }
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setFileError('Image must be less than 5MB');
        return;
      }
      setFileError('');

      const reader = new FileReader();
      reader.onerror = () => {
        setFileError('Could not read that image. Please try another photo');
      };
      reader.onloadend = () => {
        if (reader.error || !reader.result) return;
        setNewPhoto(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addPhoto = () => {
    if (newPhoto.image) {
      onUpdateUser({
        photoDiary: [
          ...photoDiary,
          {
            id: Date.now(),
            ...newPhoto,
            date: new Date().toISOString()
          }
        ]
      });
      setNewPhoto({ image: null, caption: '', date: new Date().toISOString() });
      setShowAdd(false);
    }
  };

  const deletePhoto = (id) => {
    onUpdateUser({
      photoDiary: photoDiary.filter(p => p.id !== id)
    });
    setConfirmDelete(false);
    setViewPhoto(null);
  };

  if (viewPhoto) {
    const photo = photoDiary.find(p => p.id === viewPhoto);
    if (!photo) return null;

    return (
      <div className="px-4 pt-6 pb-24 fade-in">
        <button
          onClick={() => { setConfirmDelete(false); setViewPhoto(null); }}
          className="flex min-h-[44px] items-center gap-2 text-[#C9C2E0] hover:text-white mb-2 font-bold text-sm"
        >
          <ChevronLeft className="w-4 h-4" /> Back to snapshots
        </button>

        <div className="space-y-4">
          <div className="zeno-card-in rounded-[32px] overflow-hidden border border-white/15">
            <img
              src={photo.image}
              alt={photo.caption || 'Mission snapshot from your recovery journey'}
              className="w-full h-auto"
            />
          </div>

          {photo.caption && (
            <div className="bg-white/[0.08] backdrop-blur border border-white/15 rounded-[24px] p-4">
              <div className="flex items-start gap-3">
                <MessageCircle className="w-4 h-4 text-[#C9C2E0] mt-0.5 flex-shrink-0" />
                <p className="text-[#E3DEF5] text-sm">{photo.caption}</p>
              </div>
            </div>
          )}

          <div className="bg-white/[0.08] backdrop-blur border border-white/15 rounded-[24px] p-4">
            <div className="flex items-center gap-2 text-[#C9C2E0] text-xs">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(photo.date).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit'
              })}
            </div>
          </div>

          {confirmDelete ? (
            <div className="bg-white/[0.08] backdrop-blur border border-white/15 rounded-[24px] p-4 space-y-3">
              <p className="text-white text-sm font-extrabold text-center">Delete this snapshot?</p>
              <p className="text-[#C9C2E0] text-xs font-semibold text-center">This removes it from your diary for good.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[52px] flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-[24px] font-extrabold transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deletePhoto(photo.id)}
                  className="flex-1 border border-white/15 text-[#FF9E9E] py-3 rounded-[24px] font-semibold hover:bg-[#FF9E9E]/10 transition-all flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="w-full border border-white/15 text-[#FF9E9E] py-3 rounded-[24px] font-semibold hover:bg-[#FF9E9E]/10 transition-all flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete snapshot
            </button>
          )}
        </div>
      </div>
    );
  }

  if (showAdd) {
    return (
      <div className="px-4 pt-6 pb-24 fade-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-black text-white">Add a snapshot</h2>
          <button
            onClick={() => {
              setShowAdd(false);
              setFileError('');
              setNewPhoto({ image: null, caption: '', date: new Date().toISOString() });
            }}
            aria-label="Cancel adding a photo" className="flex h-11 w-11 items-center justify-center rounded-full text-[#C9C2E0] hover:bg-white/10 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {!newPhoto.image ? (
            <div className="space-y-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="zeno-card-in w-full bg-white/[0.06] border-2 border-dashed border-white/25 hover:border-[#67D7E8] rounded-[32px] p-10 flex flex-col items-center justify-center gap-3 transition-all active:scale-[0.99]"
              >
                <Astronaut size={104} className="zeno-bob" />
                <div className="text-center">
                  <p className="text-white font-extrabold">Beam up a photo</p>
                  <p className="text-[#A79BCB] text-xs font-semibold mt-1">A moment worth remembering · JPG or PNG, up to 5MB</p>
                </div>
                <span className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold" style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}>
                  <Upload className="w-4 h-4" /> Choose photo
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              {fileError && <p className="text-[#FF9E9E] text-sm text-center" role="alert">{fileError}</p>}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-[28px] overflow-hidden border border-white/10">
                <img
                  src={newPhoto.image}
                  alt="Preview"
                  className="w-full h-auto"
                />
                <button
                  onClick={() => setNewPhoto(prev => ({ ...prev, image: null }))}
                  aria-label="Remove selected photo" className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#241447]/85 backdrop-blur text-white hover:bg-[#EE93A8] hover:text-[#3B1530] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="text-[#C9C2E0] text-xs font-medium mb-1.5 block">Caption (optional)</label>
                <textarea
                  value={newPhoto.caption}
                  onChange={e => setNewPhoto(prev => ({ ...prev, caption: e.target.value }))}
                  placeholder="What does this moment mean on your mission?" aria-label="Photo caption"
                  className="w-full bg-white/[0.08] backdrop-blur border border-white/10 rounded-[24px] px-4 py-3 text-white placeholder-[#9A92B8] focus:outline-none focus:border-[#67D7E8] min-h-[100px] resize-none"
                />
              </div>

              <button
                onClick={addPhoto}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[24px] py-3 font-extrabold transition-all hover:brightness-110 active:scale-[0.98]"
                style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530' }}
              >
                <Image className="w-4 h-4" />
                Save to mission snapshots
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-24 fade-in">
      {onBack && (
        <button onClick={onBack} className="flex min-h-[44px] items-center gap-2 text-[#C9C2E0] hover:text-white mb-2 transition-colors font-bold text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Tools
        </button>
      )}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">Mission snapshots</h1>
          <p className="text-[#A79BCB] text-sm font-semibold">Proof of the journey, frame by frame</p>
        </div>
        <Planet size={74} color="#8FE3B0" className="zeno-float shrink-0" />
      </div>

      <button
        onClick={() => setShowAdd(true)}
        className="mb-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[24px] py-3 font-extrabold transition-all hover:brightness-110 active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg,#F7C8C8,#EE93A8)', color: '#3B1530', boxShadow: '0 8px 26px rgba(238,147,168,0.35)' }}
      >
        <Camera className="w-5 h-5" />
        Add a snapshot
      </button>

      {photoDiary.length === 0 ? (
        <div className="zeno-card-in bg-white/[0.08] backdrop-blur border border-white/15 rounded-[32px] p-6 text-center">
          <Astronaut size={128} className="zeno-bob mx-auto" />
          <h3 className="text-white font-extrabold text-lg mt-2 mb-1">No snapshots yet, traveler</h3>
          <p className="text-[#C9C2E0] text-sm font-semibold leading-relaxed">
            Your first frame could be anything: a clear morning, a meal you cooked, a place that feels safe. Small moments, logged, become a constellation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-[#A79BCB] text-xs font-extrabold uppercase tracking-wide">{photoDiary.length} {photoDiary.length === 1 ? 'snapshot' : 'snapshots'} in orbit</p>
          <div className="grid grid-cols-2 gap-3">
            {[...photoDiary]
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .map(photo => (
                <button
                  key={photo.id}
                  onClick={() => setViewPhoto(photo.id)}
                  aria-label={photo.caption ? `View snapshot: ${photo.caption}` : 'View snapshot'} className="zeno-card-in relative aspect-square rounded-[24px] overflow-hidden border border-white/15 hover:border-[#67D7E8] transition-all group active:scale-[0.98]"
                >
                  <img
                    src={photo.image}
                    alt={photo.caption || 'Recovery photo'}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17102E]/85 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  {photo.caption && (
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-[#241447]/80 backdrop-blur">
                      <p className="text-white text-xs line-clamp-2">{photo.caption}</p>
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <div className="w-6 h-6 rounded-full bg-[#241447]/80 backdrop-blur flex items-center justify-center">
                      <Calendar className="w-3 h-3 text-[#C9C2E0]" />
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </div>
      )}

      <div className="mt-6 rounded-[24px] border border-white/15 bg-white/[0.06] p-4">
        <p className="text-[#C9C2E0] text-xs font-semibold text-center leading-relaxed">
          Snapshots live on your device and sync to your account. They are never shared without your permission.
        </p>
      </div>
    </div>
  );
}
