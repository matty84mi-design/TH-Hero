import type { Game, Panel } from '../types';
import { sfx } from '../audio';
import { burst, floatText } from '../fx';
import { toast } from '../ui/island';
import { MSG, TXT } from '../ui/messages';
import { pick } from '../util';
import { fixOne } from './waste';

/** I quadri surriscaldati si riparano solo con la termocamera accesa. Le esche sane non penalizzano. */
export function tryFixPanel(g: Game, o: Panel) {
  if (!o.hot) {
    if (g.thermal) toast('cold', TXT.coldPanel); else toast('think', TXT.decoyNoCam);
    sfx.no(); return;
  }
  if (!g.thermal) { toast('think', TXT.hotNoCam); sfx.no(); return; }
  o.fixed = true; fixOne(g); sfx.big();
  burst(g, o.x + 12, o.y + 12, '#ffb340', 22, 110); floatText(g, o.x + 12, o.y - 6, '92°C → 35°C', '#ffcf6b');
  toast('panel', pick(MSG.panel));
}
