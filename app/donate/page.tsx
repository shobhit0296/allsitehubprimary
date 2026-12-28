import SupportPage, { metadata } from '../support/page';

export { metadata };
export const dynamic = 'force-static';
export const revalidate = 86400;

export default SupportPage;
