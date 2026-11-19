import { Navigate, Route, Routes } from 'react-router-dom';
import { SiteLayout } from './SiteLayout';
import { Home } from './pages/Home';
import { Features } from './pages/Features';
import { Pricing } from './pages/Pricing';
import { Contact } from './pages/Contact';
import { About } from './pages/About';
import { Legal } from './pages/Legal';
import { SignIn } from './pages/auth/SignIn';
import { SignUp } from './pages/auth/SignUp';
import { ForgotPassword, ResetPassword } from './pages/auth/ResetPassword';
import { MagicLink, VerifyEmail } from './pages/auth/VerifyEmail';
import { Account } from './pages/auth/Account';

/**
 * The institutional pages of the same site as the app: everything outside /app gets the site's
 * header and footer; the auth pages (account flows from the e-mails) are part of the site too.
 */
export function Site() {
	return (
		<Routes>
			<Route element={<SiteLayout />}>
				<Route path="/" element={<Home />} />
				<Route path="/funcionalidades" element={<Features />} />
				<Route path="/precos" element={<Pricing />} />
				<Route path="/contacto" element={<Contact />} />
				<Route path="/sobre" element={<About />} />
				<Route path="/termos" element={<Legal id="termos" />} />
				<Route path="/privacidade" element={<Legal id="privacidade" />} />
				<Route path="/condicoes-do-piloto" element={<Legal id="piloto" />} />
				<Route path="/condicoes-credito-stock" element={<Legal id="credito" />} />
				<Route path="/entrar" element={<SignIn />} />
				<Route path="/criar-conta" element={<SignUp />} />
				<Route path="/esqueci-palavra-passe" element={<ForgotPassword />} />
				<Route path="/repor-palavra-passe" element={<ResetPassword />} />
				<Route path="/verificar-email" element={<VerifyEmail />} />
				<Route path="/auth/magic" element={<MagicLink />} />
				<Route path="/conta" element={<Account />} />
				<Route path="*" element={<Navigate to="/" replace />} />
			</Route>
		</Routes>
	);
}
