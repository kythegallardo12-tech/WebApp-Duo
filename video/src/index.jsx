import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/ibm-plex-sans/wght.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '../../src/styles/tokens.css';
import './video.css';
import { Composition, registerRoot } from 'remotion';
import { OrderToLedger } from './OrderToLedger';

registerRoot(() => <Composition id="OrderToLedger" component={OrderToLedger} width={1280} height={800} fps={30} durationInFrames={300} />);
