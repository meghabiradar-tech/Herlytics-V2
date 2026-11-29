
import { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import {
    registerUser,
    loginUser,
    googleLoginUser,
    forgotPassword,
    resetPassword,
    verifyEmail,
    resendVerification
} from '../services/authService'

function Auth({ onLogin }: { onLogin: () => void }) {
    const [isRegister, setIsRegister] = useState(false)
    const [isForgot, setIsForgot] = useState(false)
    const [isReset, setIsReset] = useState(false)
    const [isVerifyEmail, setIsVerifyEmail] = useState(false)

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [resetToken, setResetToken] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [verificationToken, setVerificationToken] = useState('')

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleGoogleSuccess(response: { credential?: string }) {
        if (!response.credential) {
            setError('Google sign-in failed. Please try again.')
            return
        }

        setError('')
        setSuccess('')
        setLoading(true)

        try {
            await googleLoginUser(response.credential)
            onLogin()
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Google login failed. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError('')
        setSuccess('')
        setLoading(true)

        try {
            if (isRegister) {
                await registerUser({ name, email, password })

                setIsRegister(false)
                setIsVerifyEmail(true)
                setVerificationToken('')
                setPassword('')
                setSuccess('Account created! Please verify your email.')
            } else {
                await loginUser({ email, password })
                onLogin()
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    async function handleVerifyEmail(e: React.FormEvent) {
        e.preventDefault()
        setError('')
        setSuccess('')
        setLoading(true)

        try {
            await verifyEmail(verificationToken)

            setIsVerifyEmail(false)
            setIsRegister(false)
            setPassword('')
            setVerificationToken('')

            setSuccess('Email verified successfully! You can now log in.')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Verification failed')
        } finally {
            setLoading(false)
        }
    }

    async function handleResendVerification() {
        setError('')
        setSuccess('')
        setLoading(true)

        try {
            await resendVerification(email)

            setVerificationToken('')
            setSuccess(
                'If your account exists, a new verification email has been requested.'

            )
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to resend verification'
            )
        } finally {
            setLoading(false)
        }
    }

    async function handleForgotPassword(e: React.FormEvent) {
        e.preventDefault()
        setError('')
        setSuccess('')
        setLoading(true)

        try {
            await forgotPassword(email)

            setIsForgot(false)
            setIsReset(false)

            setSuccess(
                'If your account exists, password reset instructions will be sent to your email.'
            )
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to process request'
            )
        } finally {
            setLoading(false)
        }
    }

    async function handleResetPassword(e: React.FormEvent) {
        e.preventDefault()
        setError('')
        setSuccess('')
        setLoading(true)

        try {
            await resetPassword({
                token: resetToken,
                new_password: newPassword,
            })

            setIsReset(false)
            setIsForgot(false)
            setIsRegister(false)
            setIsVerifyEmail(false)
            setPassword('')
            setNewPassword('')
            setResetToken('')

            setSuccess('Password reset successful! You can now log in.')
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to reset password'
            )
        } finally {
            setLoading(false)
        }
    }

    function goBackToLogin() {
        setIsForgot(false)
        setIsReset(false)
        setIsRegister(false)
        setIsVerifyEmail(false)
        setResetToken('')
        setVerificationToken('')
        setNewPassword('')
        setPassword('')
        setError('')
        setSuccess('')
    }

    return (
        <div className="auth-container">
            <form
                className="auth-card"
                onSubmit={
                    isForgot
                        ? handleForgotPassword
                        : isReset
                            ? handleResetPassword
                            : isVerifyEmail
                                ? handleVerifyEmail
                                : handleSubmit
                }
            >
                <h1>Herlytics</h1>
                <p>Your cycle. Your health. Your insights.</p>

                {isVerifyEmail ? (
                    <>
                        <h2>Verify Your Email</h2>

                        <p className="verify-description">
                            Your account has been created. Enter the verification
                            token sent to your email to activate your account.
                        </p>

                        <input type="email" value={email} readOnly />

                        <input
                            type="text"
                            placeholder="Verification Token"
                            value={verificationToken}
                            onChange={e => setVerificationToken(e.target.value)}
                            required
                        />

                        <button
                            type="submit"
                            className="verify-email-button"
                            disabled={loading}
                        >
                            {loading ? 'Verifying...' : 'Verify Email'}
                        </button>

                        <button
                            type="button"
                            className="resend-verification-button"
                            onClick={handleResendVerification}
                            disabled={loading}
                        >
                            {loading ? 'Please wait...' : 'Resend Verification'}
                        </button>

                        <button
                            type="button"
                            className="auth-back-link"
                            onClick={goBackToLogin}
                        >
                            Back to Login
                        </button>
                    </>
                ) : isForgot ? (
                    <>
                        <h2>Forgot Password?</h2>
                        <p>Enter your registered email to request a password reset.</p>

                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? 'Please wait...' : 'Request Reset'}
                        </button>

                        <button
                            type="button"
                            className="auth-back-link"
                            onClick={goBackToLogin}
                        >
                            Back to Login
                        </button>
                    </>
                ) : isReset ? (
                    <>
                        <h2>Reset Password</h2>
                        <p>Enter your reset token and choose a new password.</p>

                        <input
                            type="text"
                            placeholder="Reset Token"
                            value={resetToken}
                            onChange={e => setResetToken(e.target.value)}
                            required
                        />

                        <input
                            type="password"
                            placeholder="New Password (min 8 characters)"
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            minLength={8}
                            maxLength={128}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? 'Please wait...' : 'Reset Password'}
                        </button>

                        <button
                            type="button"
                            className="auth-back-link"
                            onClick={goBackToLogin}
                        >
                            Back to Login
                        </button>
                    </>
                ) : (
                    <>
                        <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>

                        {isRegister && (
                            <input
                                placeholder="Full Name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        )}

                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            minLength={isRegister ? 8 : undefined}
                            maxLength={128}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading
                                ? 'Please wait...'
                                : isRegister
                                    ? 'Register'
                                    : 'Login'}
                        </button>

                        {!isRegister && (
                            <>
                                <div className="auth-divider">
                                    <span>or</span>
                                </div>

                                <div className="google-login-wrapper">
                                    <GoogleLogin
                                        onSuccess={handleGoogleSuccess}
                                        onError={() =>
                                            setError(
                                                'Google sign-in failed. Please try again.'
                                            )
                                        }
                                    />
                                </div>

                                <div className="forgot-password-link">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsForgot(true)
                                            setError('')
                                            setSuccess('')
                                        }}
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            </>
                        )}

                        <p>
                            {isRegister
                                ? 'Already have an account?'
                                : "Don't have an account?"}
                            <button
                                type="button"
                                className="auth-switch"
                                onClick={() => {
                                    setIsRegister(!isRegister)
                                    setError('')
                                    setSuccess('')
                                }}
                            >
                                {isRegister ? 'Login' : 'Register'}
                            </button>
                        </p>
                    </>
                )}

                {error && <p className="auth-error">{error}</p>}
                {success && <p className="auth-success">{success}</p>}
            </form>
        </div>
    )
}

export default Auth
