import Image from "next/image";
export function EventPoster() {
  return (
    <div
      className="relative isolate aspect-[2/1] w-full overflow-hidden rounded-media bg-pl-purple text-paper [container-type:inline-size]"
      role="img"
      aria-label="Sound and Motion · FutureFlip demo event"
    >
      <div className="absolute inset-0 bg-linear-to-tr from-night via-pl-purple to-dance-violet" />
      <div
        aria-hidden
        className="absolute inset-0 opacity-25 [background-image:radial-gradient(var(--paper)_1px,transparent_1px)] [background-size:1.35cqw_1.35cqw]"
      />
      <div className="absolute -top-1/3 right-1/4 h-[170%] w-[13%] rotate-[24deg] bg-mic-gold" />
      <Image
        src="/images/dance-plus/hero-collage.png"
        alt=""
        width={1200}
        height={900}
        className="absolute -right-[6%] bottom-0 h-[99%] w-[65%] object-contain object-bottom"
        preload
      />
      <div className="absolute inset-y-0 left-0 flex w-[58%] flex-col justify-center pl-[6%]">
        <span className="mb-[3cqw] text-[1.8cqw] font-semibold tracking-[0.23em] uppercase">
          FutureFlip / Live
        </span>
        <span className="-rotate-3 text-[11cqw] leading-[.85] font-black tracking-[-.07em] uppercase italic">
          Sound
          <br />
          <span className="text-mic-gold">&amp; Motion</span>
        </span>
        <span className="mt-[4cqw] self-start bg-paper px-[1.6cqw] py-[.6cqw] text-[1.85cqw] font-bold tracking-widest text-night uppercase">
          Demo event
        </span>
      </div>
    </div>
  );
}
