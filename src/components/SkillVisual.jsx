// Visuels des cartes de compétences : de petites scènes dessinées, décoratives (aria-hidden).
import Topology from './Topology';

function Rack() {
  return (
    <div className="viz-rack">
      {['srv-01', 'srv-02', 'hyperv', 'nas', 'pfsense', 'switch'].map((n, i) => (
        <div key={n} className="viz-rack__unit" style={{ '--d': `${(i * 0.37) % 1.3}s` }}>
          <span className="viz-rack__led" />
          <span className="viz-rack__led viz-rack__led--b" />
          <span className="viz-rack__name">{n}</span>
          <span className="viz-rack__bays" />
        </div>
      ))}
    </div>
  );
}

function Terminal() {
  return (
    <pre className="viz-term">
      <span className="viz-term__p">$</span> sudo certbot renew{'\n'}
      <span className="viz-term__ok">✓</span> certificats à jour{'\n'}
      <span className="viz-term__p">$</span> sudo nginx -t{'\n'}
      <span className="viz-term__ok">✓</span> syntax is ok{'\n'}
      <span className="viz-term__p">$</span> sudo wg show wg0{'\n'}
      {'  '}interface: wg0{'\n'}
      {'  '}listening port: 51820{'\n'}
      <span className="viz-term__p">$</span> <span className="viz-term__caret" />
    </pre>
  );
}

function Code() {
  return (
    <pre className="viz-code">
      <span className="viz-code__c"># sauvegarde chaque nuit à 3 h</span>{'\n'}
      <span className="viz-code__k">0 3 * * *</span> /opt/scripts/backup.sh{'\n\n'}
      <span className="viz-code__k">SELECT</span> nom, poste{'\n'}
      <span className="viz-code__k">FROM</span> utilisateurs{'\n'}
      <span className="viz-code__k">WHERE</span> site = <span className="viz-code__s">'Le Cheylas'</span>;
    </pre>
  );
}

export default function SkillVisual({ kind }) {
  return (
    <div className={`skill__viz skill__viz--${kind}`} aria-hidden="true">
      {kind === 'topology' && <Topology />}
      {kind === 'rack' && <Rack />}
      {kind === 'terminal' && <Terminal />}
      {kind === 'code' && <Code />}
    </div>
  );
}
