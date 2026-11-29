"use client";

// Relaxセッション画面
// 走査線の絵が呼吸サイクルに合わせてずれて広がる → ユーザーはその動きに合わせて呼吸する

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useAudioStore } from "@/store/audioStore";

// 音量をなめらかに変化させる（setIntervalベース）
function fadeVolume(
  audio: HTMLAudioElement,
  target: number,
  durationMs: number,
  onDone?: () => void
): ReturnType<typeof setInterval> {
  const steps    = 30;
  const stepMs   = durationMs / steps;
  const startVol = audio.volume;
  const delta    = (target - startVol) / steps;
  let   count    = 0;
  const id = setInterval(() => {
    count++;
    audio.volume = Math.max(0, Math.min(1, startVol + delta * count));
    if (count >= steps) {
      clearInterval(id);
      audio.volume = target;
      onDone?.();
    }
  }, stepMs);
  return id;
}
import { useTimer } from "@/hooks/useTimer";
import { useBreath } from "@/hooks/useBreath";
import { connectGain } from "@/lib/playSound";
import type { RelaxConfig } from "./RelaxSetup";
import ScanlineArt from "@/components/app/ui/ScanlineArt";
import { Blocks, GlyphPause, GlyphPlay, GlyphStop, PixelButton, appStyles as a } from "@/components/app/ui/parts";

type Props = {
  config: RelaxConfig;
  onDone: () => void;
};

// ─────────────────────────────────────────────────
// RelaxSession
// ─────────────────────────────────────────────────
// relax_music フォルダ内の全トラック
const RELAX_TRACKS = [
  "Ab Major Starlight (1).m4a",
  "Ab Major Starlight.m4a",
  "Breathing Fuzz (1).m4a",
  "Breathing Fuzz.m4a",
  "Breathing Silences (1).m4a",
  "Breathing Silences (2).m4a",
  "Breathing Silences.m4a",
  "Breathing Space (1).m4a",
  "Breathing Space.m4a",
  "Glowing Pad Silence (1).m4a",
  "Glowing Pad Silence (2).m4a",
  "Glowing Pad Silence.m4a",
  "Lighthouse Coffee (1).m4a",
  "Lighthouse Coffee.m4a",
  "Lighthouse-Theremin Hum (1).m4a",
  "Lighthouse-Theremin Hum.m4a",
  "Moon-Tide Pad (1).m4a",
  "Moon-Tide Pad.m4a",
  "Velvet Fume Hush.m4a",
  "relax.m4a",
  "relax2.m4a",
].map(f => `/sounds/relax_music/${encodeURIComponent(f)}`);

export default function RelaxSession({ config, onDone }: Props) {
  const durationSec = config.duration * 60;
  const { timeLeft, formatted, isFinished, start, startFromRemaining, initPaused, pause, resume } = useTimer(durationSec);
  const { phase, label, brightness } = useBreath(true);
  // HTMLAudioElement のみで管理（Web Audio API不使用 → iOS自動再生＆バックグラウンド対応）
  const audioElRef      = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  // GainNodeハンドル（iOS対応音量制御 - audio.volumeはiOSで無視されるため）
  const gainHandleRef   = useRef<ReturnType<typeof connectGain>>(null);
  const timeLeftRef     = useRef(durationSec);
  const sessionEndedRef = useRef(false); // 完了・手動終了時はtimerSnap保存をスキップ
  const { setAudio, stopAndClear, timerSnap, saveTimerSnap } = useAudioStore();
  const [isPaused, setIsPaused] = useState(false);
  // 画面タップでナビ表示切り替え（初期は非表示）
  const [navVisible, setNavVisible] = useState(false);

  // timeLeftが変わるたびにrefを同期
  useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);

  const handlePauseResume = () => {
    if (isPaused) {
      resume();
      audioElRef.current?.play().catch(console.error);
      setIsPaused(false);
      saveTimerSnap({ remainingSeconds: timeLeftRef.current, savedAt: Date.now(), isPaused: false, route: "/app/relax" });
    } else {
      pause();
      audioElRef.current?.pause();
      setIsPaused(true);
      saveTimerSnap({ remainingSeconds: timeLeftRef.current, savedAt: 0, isPaused: true, route: "/app/relax" });
    }
  };

  // endsound を再生してからコールバックを呼ぶ
  const playEndSound = (callback: () => void) => {
    const se = new Audio("/sounds/endsound.m4a");
    se.volume = 0.175;
    se.play().catch(console.error);
    se.addEventListener("ended", callback, { once: true });
    // 読み込み失敗などで ended が来ない場合の保険
    setTimeout(callback, 4000);
  };

  const handleEnd = () => {
    sessionEndedRef.current = true;
    if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
    // GainNodeを切断してBGMを即停止 → endsound再生
    gainHandleRef.current?.disconnect();
    gainHandleRef.current = null;
    const a = audioElRef.current;
    if (a) a.pause();
    stopAndClear();
    const se = new Audio("/sounds/endsound.m4a");
    se.volume = 0.175;
    se.play().catch(console.error);
    onDone();
  };

  // タイマー開始 + ランダムBGM（HTMLAudioElement のみ → iOS バックグラウンド再生対応）
  useEffect(() => {
    const { audio: storeAudio, meta: storeMeta } = useAudioStore.getState();
    // 同一セッションへの復帰かどうかを判定
    // ルート・durationが一致する場合のみ復帰とみなす
    const isReturning = !!storeAudio && !storeAudio.paused
      && storeMeta?.route === "/app/relax"
      && storeMeta?.config?.duration === config.duration;

    // タイマー復元（同じセッションに戻ってきた場合のみ）
    // timerSnap.routeが"/app/relax"でない場合は別セッションのスナップなので無視
    if (timerSnap && isReturning && timerSnap.route === "/app/relax") {
      if (timerSnap.isPaused) {
        initPaused(timerSnap.remainingSeconds);
        setIsPaused(true);
      } else {
        const elapsed = (Date.now() - timerSnap.savedAt) / 1000;
        const adjusted = Math.max(0, timerSnap.remainingSeconds - elapsed);
        startFromRemaining(adjusted);
      }
      timeLeftRef.current = timerSnap.remainingSeconds;
    } else {
      start();
    }

    const TARGET_VOL = 0.25;

    if (isReturning) {
      // ホームから戻ってきた場合：既存の音楽をそのまま引き継ぐ
      audioElRef.current = storeAudio;
      // StrictMode等でフェードタイマーが中断されていた場合は補正フェードを開始
      // iOS: audio.volumeは無視されるため connectGain を試み、失敗時のみ fadeVolume で補正
      if (storeAudio.volume < 0.9) {
        const handle = connectGain(storeAudio, storeAudio.volume || 0.001);
        if (handle) {
          gainHandleRef.current = handle;
          handle.fadeTo(TARGET_VOL, 1000);
        } else {
          // GainNodeが既に接続済みの場合（前回mountのhandleが継続中）は何もしない
          if (storeAudio.volume < 0.9) {
            fadeTimerRef.current = fadeVolume(storeAudio, TARGET_VOL, 1000);
          }
        }
      }
    } else {
      // 新規セッション：ランダムトラックを選んで再生
      const track = RELAX_TRACKS[Math.floor(Math.random() * RELAX_TRACKS.length)];

      const audio = new Audio(track);
      audio.loop   = true;
      // 0.001から開始（iOSは volume=0 だとオーディオセッションが起動しないため）
      audio.volume = 0.001;
      audioElRef.current = audio;
      // グローバルストアに登録（既存セッションは teardown で完全停止される）。
      // このセッションの停止処理も登録：要素停止＋GainNode切断。
      setAudio(
        audio,
        { label: "Relax · 呼吸", route: "/app/relax", mode: "relax", config },
        () => {
          gainHandleRef.current?.disconnect();
          gainHandleRef.current = null;
          audio.pause();
        },
      );

      // setActionHandler を登録しないと iOS がロック時に pause を送って止めてしまう
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: "mumu", artist: "Relax" });
        navigator.mediaSession.setActionHandler("play",  () => { audioElRef.current?.play().catch(() => {}); });
        navigator.mediaSession.setActionHandler("pause", () => { /* 一時停止を許可しない（バックグラウンド継続） */ });
        navigator.mediaSession.setActionHandler("stop",  () => { /* 同上 */ });
        // 再生中を明示（iOSがバックグラウンドで再生セッションを維持しやすくなる）
        navigator.mediaSession.playbackState = "playing";
      }

      audio.play().catch(console.error);
      // GainNodeによるフェードイン（iOS対応）→ 失敗時はaudio.volumeベースにフォールバック
      const handle = connectGain(audio, 0.001);
      gainHandleRef.current = handle;
      if (handle) {
        handle.fadeTo(TARGET_VOL, 3000);
      } else {
        fadeTimerRef.current = fadeVolume(audio, TARGET_VOL, 3000);
      }
    }

    // アンマウント時はタイマー状態を保存（完了・手動終了済みの場合は保存しない）
    return () => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      // セッション終了時のみGainNodeを切断（画面遷移中はGainNodeを維持して音楽継続）
      if (sessionEndedRef.current) {
        gainHandleRef.current?.disconnect();
        gainHandleRef.current = null;
      }
      if (!sessionEndedRef.current) {
        saveTimerSnap({
          remainingSeconds: timeLeftRef.current,
          savedAt: Date.now(),
          isPaused: false,
          route: "/app/relax",
        });
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // タイマー完了 → 完了画面へ
  useEffect(() => {
    if (isFinished) {
      sessionEndedRef.current = true;
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      const a      = audioElRef.current;
      const handle = gainHandleRef.current;
      const onFadeDone = () => {
        handle?.disconnect();
        gainHandleRef.current = null;
        stopAndClear();
        playEndSound(onDone);
      };
      if (a) {
        if (handle) {
          // GainNodeによるフェードアウト（iOS対応）
          handle.fadeTo(0, 1200, onFadeDone);
        } else {
          fadeVolume(a, 0, 1200, onFadeDone);
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFinished, onDone, stopAndClear]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className={a.session}
      // ナビを隠している間は、画面ごと下のナビより上に重ねる（タップで出し入れ）
      style={{ zIndex: navVisible ? 40 : 61 }}
      onClick={() => setNavVisible(v => !v)}
    >
      {/* 残り時間 */}
      <p className={a.clockS} aria-label={`残り ${formatted}`}>{formatted}</p>

      {/* フェーズラベル（吸う・止める・吐く） */}
      <motion.p
        key={phase}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={a.phase}
        aria-live="polite"
      >
        {label}
      </motion.p>

      {/* 走査線の絵 — 吸うと線が大きくずれて広がり、吐くと静かに揃っていく */}
      <ScanlineArt pattern="swoosh" level={brightness} paused={isPaused} ratio={0.82} className={a.art} />

      {/* 進み具合 */}
      <Blocks value={1 - timeLeft / durationSec} className={a.sessionBlocks} />

      {/* ボタン行（一時停止 + 終了）— タップがナビトグルに伝播しないよう止める */}
      <div className={a.controls} onClick={e => e.stopPropagation()}>
        <PixelButton size="s" selected onClick={handlePauseResume}>
          <span className="inline-flex items-center gap-2">
            {isPaused ? <GlyphPlay /> : <GlyphPause />}
            {isPaused ? "再開" : "一時停止"}
          </span>
        </PixelButton>
        <PixelButton size="s" onClick={handleEnd}>
          <span className="inline-flex items-center gap-2">
            <GlyphStop />
            終了
          </span>
        </PixelButton>
      </div>

      {/* BGMメモ — ナビ表示時はナビの上に出す */}
      <p className={a.bgm} style={{ bottom: navVisible ? 88 : 28 }}>♪ RELAX</p>

    </motion.div>
  );
}
