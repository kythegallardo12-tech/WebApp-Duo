import { Check, Minus, Monitor, Moon, Sun } from 'lucide-react';
import PageHead from '../../shell/PageHead';
import RadioSegments from '../../ui/RadioSegments';
import BusinessSettings from './BusinessSettings';
import DataTools from './DataTools';
import Section from './Section';
import TeamManager from './TeamManager';
import useTheme from '../../hooks/useTheme';
import useStore from '../../store/useStore';
import useAuth from '../../store/useAuth';

const ROLE_MATRIX = [
  ['View figures, products, inventory and orders', true, true],
  ['Create and edit products', true, true],
  ['Adjust stock', true, true],
  ['Create, advance and cancel orders', true, true],
  ['Delete products', false, true],
  ['Manage users', false, true],
  ['Edit business settings', false, true],
  ['Import browser data, reset sample data', false, true],
];

const Preference = ({ label, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
    <p>{label}</p>
    {children}
  </div>
);

const SettingsPage = () => {
  const can = useAuth((s) => s.can);
  const features = useAuth((s) => s.features);
  const user = useAuth((s) => s.user);
  const productView = useStore((s) => s.productView);
  const setProductView = useStore((s) => s.setProductView);
  const { choice, setTheme } = useTheme();

  const canImport = can('data:import');
  const canReset = can('data:reset') && !!features?.devReset;
  const sections = [
    ['settings-appearance', 'Appearance', true],
    ['settings-business', 'Business', true],
    ['settings-team', 'Team', can('users:manage')],
    ['settings-roles', 'Roles', true],
    ['settings-data', 'Data tools', canImport || canReset],
  ].filter(([, , shown]) => shown);

  return (
    <>
      <PageHead title="Settings">Appearance, business details and team access</PageHead>

      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-x-5 lg:block">
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex min-h-11 min-w-11 items-center text-sm font-medium text-muted hover:text-ink hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-4xl space-y-14">
          <Section id="settings-appearance" title="Appearance" description="Saved in this browser only.">
            <div className="ledger">
              <Preference label="Theme">
                <RadioSegments
                  name="theme"
                  label="Theme"
                  options={[
                    ['light', 'Light', Sun],
                    ['dark', 'Dark', Moon],
                    ['system', 'System', Monitor],
                  ]}
                  value={choice}
                  onChange={setTheme}
                />
              </Preference>
              <Preference label="Product layout">
                <RadioSegments
                  name="product-view"
                  label="Product layout"
                  options={[
                    ['grid', 'Grid'],
                    ['list', 'Table'],
                  ]}
                  value={productView}
                  onChange={setProductView}
                />
              </Preference>
            </div>
          </Section>

          <BusinessSettings canEdit={can('settings:write')} />

          {can('users:manage') && <TeamManager />}

          <Section
            id="settings-roles"
            title="Roles and permissions"
            description={
              <>
                You are signed in as <strong className="font-semibold text-ink capitalize">{user?.role}</strong>. The server enforces these rules.
              </>
            }
          >
            <div className="table-wrap">
              <table className="table" data-testid="role-matrix">
                <thead>
                  <tr>
                    <th scope="col">Capability</th>
                    <th scope="col" className="w-20 text-center">
                      Staff
                    </th>
                    <th scope="col" className="w-20 text-center">
                      Admin
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ROLE_MATRIX.map(([label, ...roles]) => (
                    <tr key={label}>
                      <td>{label}</td>
                      {roles.map((ok, i) => (
                        <td key={i} className="text-center">
                          {ok ? <Check size={16} className="inline text-accent-text" aria-label="Allowed" /> : <Minus size={16} className="inline text-muted" aria-label="Not allowed" />}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          {(canImport || canReset) && <DataTools canImport={canImport} canReset={canReset} />}
        </div>
      </div>
    </>
  );
};

export default SettingsPage;
