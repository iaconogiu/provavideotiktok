import React from 'react';
import {Composition, staticFile} from 'remotion';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {PullmanVideo} from './PullmanVideo';
import {FPS, H, W} from './lib/theme';
import {SimbaV5} from './simba/SimbaV5';
import {Avatar} from './Avatar';
import {TappoVideo} from './tappo/TappoVideo';
import {Test3D} from './tappo/Test3D';
import {DURATION} from './simba/theme';
import {INCHIOSTRO_FRAMES, Inchiostro} from './inchiostro/Inchiostro';
import * as INK from './inchiostro/ink';
import {RESTA_FRAMES, Resta} from './resta/Resta';
import {FPS as UNO_FPS, UNO_FRAMES, Uno} from './uno/Uno';
import {ANGOLO_FRAMES, Angolo} from './angolo/Angolo';
import {FPS as ANG_FPS} from './angolo/kit';
import {LUNA_FRAMES, Luna} from './luna/Luna';
import {TOSSICO_FRAMES, Tossico} from './tossico/Tossico';
import {FIERO_FRAMES, Fiero} from './fiero/Fiero';
import {FREEDOM_FRAMES, Freedom} from './freedom/Freedom';
import {FPS as ROC_FPS, ROCCIA_FRAMES, Roccia} from './roccia/Roccia';
import {DIO_FRAMES, Dio, FPS as DIO_FPS} from './dio/Dio';
import {ARTE_FRAMES, Arte, FPS as ARTE_FPS} from './arte/Arte';
import {TIDIRO_FRAMES, TiDiro, FPS as TIDIRO_FPS} from './tidiro/TiDiro';
import {VISIONE_FRAMES, Visione, FPS as VISIONE_FPS} from './visione/Visione';
import {NOTTE_FRAMES, Notte, FPS as NOTTE_FPS} from './notte/Notte';
import {SCROLL2_FRAMES, Scroll2, FPS as SCROLL2_FPS, W as SCROLL2_W, H as SCROLL2_H} from './scroll2/Scroll2';
import {SCROLL_FRAMES, Scroll, FPS as SCROLL_FPS, W as SCROLL_W, H as SCROLL_H} from './scroll/Scroll';
import {RICAMO_FRAMES, Ricamo, FPS as RICAMO_FPS} from './ricamo/Ricamo';
import {SUB_FRAMES, Sub, SUB_FPS} from './sub/Sub';
import {MIX_FRAMES, Mix, FPS as MIX_FPS} from './mix/Mix';
import {REEL_FRAMES, Reel, REEL_FPS, REEL_W, REEL_H} from './reel/Reel';
import {ASFALTO, Asfalto} from './asfalto/Asfalto';
import {FACCE, Facce} from './facce/Facce';
import {OMBRE, Ombre} from './ombre/Ombre';
import {VAPORE, Vapore} from './vapore/Vapore';
import {MANIFESTI, Manifesti} from './manifesti/Manifesti';
import {SIMBA_FRAMES, Simba, FPS as SIMBA_FPS} from './simba/Simba';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="PullmanVideo"
    component={PullmanVideo}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={FPS * 58}
    calculateMetadata={async () => {
      // la durata del video è quella dell'audio
      const sec = await getAudioDurationInSeconds(staticFile('voce.mp3'));
      return {durationInFrames: Math.ceil(sec * FPS)};
    }}
  />
  <Composition id="Simba22Freedom" component={SimbaV5} width={W} height={H} fps={FPS} durationInFrames={Math.floor(DURATION * FPS)} />
  <Composition
    id="TappoPenna"
    component={TappoVideo}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={FPS * 55}
    calculateMetadata={async () => ({durationInFrames: Math.ceil((await getAudioDurationInSeconds(staticFile('tappo/voce.mp3'))) * FPS)})}
  />
  <Composition id="Test3D" component={Test3D} width={1080} height={1920} fps={60} durationInFrames={120} defaultProps={{which: 'cap' as const}} />
  <Composition id="Avatar" component={Avatar} width={1080} height={1080} fps={30} durationInFrames={1} defaultProps={{variant: 'blu' as const}} />
  <Composition id="Inchiostro" component={Inchiostro} width={INK.W} height={INK.H} fps={INK.FPS} durationInFrames={INCHIOSTRO_FRAMES} />
  <Composition id="Resta" component={Resta} width={INK.W} height={INK.H} fps={INK.FPS} durationInFrames={RESTA_FRAMES} />
  <Composition id="Uno" component={Uno} width={1080} height={1920} fps={UNO_FPS} durationInFrames={UNO_FRAMES} />
  <Composition id="Angolo" component={Angolo} width={1920} height={1080} fps={ANG_FPS} durationInFrames={ANGOLO_FRAMES} />
  <Composition id="Luna" component={Luna} width={1920} height={1080} fps={ANG_FPS} durationInFrames={LUNA_FRAMES} />
  <Composition id="Tossico" component={Tossico} width={1920} height={1080} fps={ANG_FPS} durationInFrames={TOSSICO_FRAMES} />
  <Composition id="Fiero" component={Fiero} width={1920} height={1080} fps={ANG_FPS} durationInFrames={FIERO_FRAMES} />
  <Composition id="Freedom" component={Freedom} width={1920} height={1080} fps={60} durationInFrames={FREEDOM_FRAMES} />
      <Composition id="Roccia" component={Roccia} width={1920} height={1080} fps={ROC_FPS} durationInFrames={ROCCIA_FRAMES} />
      <Composition id="Dio" component={Dio} width={1920} height={1080} fps={DIO_FPS} durationInFrames={DIO_FRAMES} />
      <Composition id="Arte" component={Arte} width={1080} height={1920} fps={ARTE_FPS} durationInFrames={ARTE_FRAMES} />
      <Composition id="TiDiro" component={TiDiro} width={1920} height={1080} fps={TIDIRO_FPS} durationInFrames={TIDIRO_FRAMES} />
      <Composition id="Visione" component={Visione} width={1920} height={1080} fps={VISIONE_FPS} durationInFrames={VISIONE_FRAMES} />
      <Composition id="Scroll2" component={Scroll2} width={SCROLL2_W} height={SCROLL2_H} fps={SCROLL2_FPS} durationInFrames={SCROLL2_FRAMES} />
      <Composition id="Scroll" component={Scroll} width={SCROLL_W} height={SCROLL_H} fps={SCROLL_FPS} durationInFrames={SCROLL_FRAMES} />
      <Composition id="Reel" component={Reel} width={REEL_W} height={REEL_H} fps={REEL_FPS} durationInFrames={REEL_FRAMES} />
      <Composition id="Asfalto" component={Asfalto} {...ASFALTO} />
      <Composition id="Facce" component={Facce} {...FACCE} />
      <Composition id="Ombre" component={Ombre} {...OMBRE} />
      <Composition id="Vapore" component={Vapore} {...VAPORE} />
      <Composition id="Manifesti" component={Manifesti} {...MANIFESTI} />
      <Composition id="Ricamo" component={Ricamo} width={1080} height={1920} fps={RICAMO_FPS} durationInFrames={RICAMO_FRAMES} />
      <Composition id="Sub" component={Sub} width={576} height={1024} fps={SUB_FPS} durationInFrames={SUB_FRAMES} />
      <Composition id="Mix" component={Mix} width={1920} height={1080} fps={MIX_FPS} durationInFrames={MIX_FRAMES} />
      <Composition id="Simba" component={Simba} width={1920} height={1080} fps={SIMBA_FPS} durationInFrames={SIMBA_FRAMES} />
      <Composition id="Notte" component={Notte} width={1920} height={1080} fps={NOTTE_FPS} durationInFrames={NOTTE_FRAMES} />
  </>
);
