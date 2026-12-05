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

// Console d'administration du tenant : comptes Entra ID, puis postes gérés par Intune.
function Tenant() {
  const users = [
    ['AT', 'atelier-07', 'Production'],
    ['CO', 'compta', 'Bureaux'],
    ['AC', 'accueil', 'Bureaux'],
  ];
  const devices = [
    ['PC-ATELIER-07', 'conforme', 'ok'],
    ['PC-COMPTA-02', 'conforme', 'ok'],
    ['PC-ACCUEIL-01', 'mise à jour', 'wait'],
  ];
  return (
    <div className="viz-tenant">
      <p className="viz-tenant__bar">Entra ID <span>· utilisateurs</span></p>
      <ul className="viz-tenant__users">
        {users.map(([i, n, g], k) => (
          <li key={n} style={{ '--d': `${k * 0.6}s` }}>
            <span className="viz-tenant__avatar">{i}</span>
            <span className="viz-tenant__name">{n}</span>
            <span className="viz-tenant__group">{g}</span>
            <span className="viz-tenant__mfa">MFA ✓</span>
          </li>
        ))}
      </ul>
      <p className="viz-tenant__bar">Intune <span>· appareils</span></p>
      <ul className="viz-tenant__devices">
        {devices.map(([n, st, kind]) => (
          <li key={n} className={`is-${kind}`}>
            <span className="viz-tenant__dot" />
            <span className="viz-tenant__name">{n}</span>
            <span className="viz-tenant__state">{st}</span>
          </li>
        ))}
      </ul>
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
      <span className="viz-code__k">WHERE</span> site = <span className="viz-code__s">{"'Le Cheylas'"}</span>;
    </pre>
  );
}

export default function SkillVisual({ kind }) {
  return (
    <div className={`skill__viz skill__viz--${kind}`} aria-hidden="true">
      {kind === 'topology' && <Topology />}
      {kind === 'rack' && <Rack />}
      {kind === 'tenant' && <Tenant />}
      {kind === 'terminal' && <Terminal />}
      {kind === 'code' && <Code />}
    </div>
  );
}
