import { useMutation } from "@tanstack/react-query";
import { DownloadIcon, PauseIcon, PlayIcon } from "lucide-react";
import { type SyntheticEvent, useEffect, useRef, useState } from "react";
import api from "@/api";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import type { StemId } from "@/constants/stems";

type Props = {
  separationId: string;
  stem: StemId;
  label: string;
  songKey: string | null;
  fileName: string;
};

export const StemRow = ({
  separationId,
  stem,
  label,
  songKey,
  fileName,
}: Props) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fetchMutation = useMutation(api.gateway.mutations.fetchStemFile);
  // Play and download share one fetch of the file, kept as a blob URL.
  const fileUrlRef = useRef<Promise<string>>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [playError, setPlayError] = useState<string | null>(null);
  const error = playError ?? fetchMutation.error?.message;

  useEffect(
    () => () => void fileUrlRef.current?.then(URL.revokeObjectURL, () => {}),
    [],
  );

  const loadFileUrl = async () => {
    fileUrlRef.current ??= fetchMutation
      .mutateAsync({ separationId, stem })
      .then((blob) => URL.createObjectURL(blob));
    setPlayError(null);
    try {
      return await fileUrlRef.current;
    } catch {
      fileUrlRef.current = null;
      return null;
    }
  };

  const play = async (fraction?: number) => {
    const audio = audioRef.current;
    const url = await loadFileUrl();
    if (!audio || !url) {
      return;
    }
    if (audio.src !== url) {
      audio.src = url;
    }
    if (fraction !== undefined) {
      // Seeking needs the duration, which is unknown until metadata loads.
      if (audio.readyState < audio.HAVE_METADATA && !audio.error) {
        await new Promise((resolve) => {
          audio.addEventListener("loadedmetadata", resolve, { once: true });
          audio.addEventListener("error", resolve, { once: true });
        });
      }
      if (audio.duration) {
        audio.currentTime = fraction * audio.duration;
      }
    }
    await audio
      .play()
      .catch(() =>
        setPlayError("This file won’t play here. Download it instead."),
      );
  };

  const togglePlay = () =>
    audioRef.current?.paused ? play() : audioRef.current?.pause();

  const download = async () => {
    const url = await loadFileUrl();
    if (!url) {
      return;
    }
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
  };

  const handlePlay = () => setIsPlaying(true);

  const handlePause = () => setIsPlaying(false);

  const handleTimeUpdate = ({
    currentTarget: audio,
  }: SyntheticEvent<HTMLAudioElement>) =>
    setProgress(audio.duration ? audio.currentTime / audio.duration : 0);

  const handleEnded = () => setProgress(0);

  const handleSeek = ([fraction]: number[]) => {
    const audio = audioRef.current;
    // Not loaded yet: load the stem and start playing from here.
    if (!audio?.duration) {
      return void play(fraction);
    }
    audio.currentTime = fraction * audio.duration;
    setProgress(fraction);
  };

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
      <Button
        size="icon"
        variant={isPlaying ? "default" : "secondary"}
        aria-label={`${isPlaying ? "Pause" : "Play"} ${label}`}
        className="size-11 rounded-full sm:size-9"
        onClick={togglePlay}
      >
        {fetchMutation.isPending ? (
          <Spinner />
        ) : isPlaying ? (
          <PauseIcon />
        ) : (
          <PlayIcon />
        )}
      </Button>
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-medium">{label}</span>
          <span className="text-xs text-muted-foreground">{songKey}</span>
        </div>
        <Slider
          value={[progress]}
          max={1}
          step={0.001}
          onValueChange={handleSeek}
          aria-label={`${label} playback position`}
          className="[&_[data-slot=slider-range]]:bg-chart-2"
        />
        {error && <span className="text-xs text-destructive">{error}</span>}
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Download ${label}`}
        className="size-11 text-muted-foreground sm:size-9"
        onClick={download}
      >
        <DownloadIcon />
      </Button>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- music stems have no words to caption */}
      <audio
        ref={audioRef}
        onPlay={handlePlay}
        onPause={handlePause}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
    </li>
  );
};
