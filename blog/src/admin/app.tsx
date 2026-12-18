import type { StrapiApp } from '@strapi/strapi/admin';
import { ArchiveBookPanel } from './components/ArchiveBookPanel';


function Test() {
  return (
    <button></button>
  )
}

const SITE_SETTING_UID = 'api::site-setting.site-setting';

export default {
  config: { locales: [] },
  bootstrap(app: StrapiApp) {
    const contentManager = app.getPlugin('content-manager') as unknown as {
      apis: { addEditViewSidePanel: (panels: unknown[]) => void };
    };
    contentManager.apis.addEditViewSidePanel([
      ({ model }: { model: string }) => {
        if (model !== SITE_SETTING_UID) return null;
        return {
          title: 'Book of the moment',
          content: <ArchiveBookPanel />,
        };
      },
    ]);
  },
};