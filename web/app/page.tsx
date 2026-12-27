import { redirect } from 'next/navigation';

import { HOME_PATH } from '@/lib/sign-in-paths';

const HomePage = () => redirect(HOME_PATH);

export default HomePage;
