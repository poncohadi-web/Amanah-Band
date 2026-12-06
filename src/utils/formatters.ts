import { GearItem, Setlist, Song } from '../types/band';

export function formatRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(abs);
  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDateId(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatShortDateId(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(parsed);
}

export function buildTechnicalRiderText(
  bandName: string,
  gearItems: GearItem[],
  memberNamesById: Record<string, string>,
): string {
  const lines = [
    `TECHNICAL RIDER & DAFTAR PERLENGKAPAN — ${bandName.toUpperCase()}`,
    `Tanggal Cetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`,
    '',
    'Perlengkapan yang Dibawa Band:',
  ];

  gearItems.forEach((item, index) => {
    const owner = memberNamesById[item.ownerId] || 'Tim Band';
    const noteSuffix = item.notes ? ` (${item.notes})` : '';
    lines.push(`${index + 1}. ${item.name} — PJ: ${owner}${noteSuffix}`);
  });

  lines.push('');
  lines.push('Kebutuhan Dasar dari Venue / Sound System:');
  lines.push('- 4x Monitor panggung (atau jalur In-Ear Monitor stereo)');
  lines.push('- 1x Drum kit standar venue + mic set lengkap');
  lines.push('- 2x Ampli gitar & 1x Ampli bass (atau DI Box ke FOH)');
  lines.push('- 2x Mic vokal dinamis (Lead & Backing) + stand boom');

  return lines.join('\n');
}

export function buildSetlistShareText(
  bandName: string,
  setlist: Setlist,
  songsById: Record<string, Song>,
): string {
  const resolved = setlist.songIds.map((id) => songsById[id]).filter(Boolean);
  const totalSec = resolved.reduce((acc, s) => acc + s.durationSec, 0);
  const lines = [
    `SETLIST ${bandName.toUpperCase()} — ${setlist.name}`,
    `Total Lagu: ${resolved.length} · Estimasi Durasi: ${formatDuration(totalSec)}`,
  ];
  if (setlist.youtubeUrl) {
    lines.push(`Kanal / Video YouTube Setlist: ${setlist.youtubeUrl}`);
  }
  lines.push('');
  resolved.forEach((song, idx) => {
    const ytSuffix = song.youtubeUrl ? ` — YouTube: ${song.youtubeUrl}` : '';
    lines.push(
      `${idx + 1}. ${song.title} [${song.musicalKey} · ${song.bpm} BPM · ${formatDuration(song.durationSec)}]${ytSuffix}`,
    );
  });
  if (setlist.notes) {
    lines.push('', `Catatan Panggung: ${setlist.notes}`);
  }
  return lines.join('\n');
}
