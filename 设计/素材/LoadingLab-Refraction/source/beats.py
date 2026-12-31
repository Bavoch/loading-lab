"""从实际声轨提取双频段瞬态，分镜仍以拍数编排。"""
from pathlib import Path
import json
import numpy as np
from scipy.io import wavfile
from scipy import signal, ndimage

def accents(level, decay, min_gap):
    level = ndimage.gaussian_filter1d(level, 1.2)
    norm = max(1e-6, np.percentile(level, 99.5))
    peaks = signal.find_peaks(level, distance=min_gap * 200, prominence=.09*norm)[0]
    ticks = np.arange(2400)/60
    envelope = np.zeros_like(ticks)
    for i in peaks:
        # 窗中心与差分的偏移量约 26 毫秒，峰值稍向前对齐到鼓头。
        t = i/200 + .017
        d = ticks - t
        strength = min(1, level[i]/norm)
        curve = np.exp(-np.maximum(0,d)/decay - (np.minimum(0,d)/.022)**2)
        envelope = np.maximum(envelope, curve*strength)
    return np.round(255*envelope).astype(int).tolist()

for wav in Path('audio').glob('refraction.wav'):
    rate, audio = wavfile.read(wav)
    assert rate == 48000 and len(audio)==rate*40
    x = audio.astype(float).mean(axis=1)/32768
    frames = np.lib.stride_tricks.sliding_window_view(x,2048)[::240]
    fft = abs(np.fft.rfft(frames*np.hanning(2048),axis=1))
    weight = np.sqrt(fft[:,:7])
    top = np.log1p(fft[:,40:680])
    rising = lambda y: np.maximum(y[2:]-y[:-2],0).sum(axis=1)
    data = dict(kick=accents(rising(weight),.086,.175),attack=accents(rising(top),.052,.083))
    wav.with_suffix('.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
