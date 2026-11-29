import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
    UserRound,
    Mail,
    ShieldCheck,
    Loader2,
    Pencil,
    Check,
    X,
    Camera,
} from 'lucide-react'

import {
    getMyProfile,
    updateMyProfile,
    uploadProfilePicture,
    removeProfilePicture,
} from '../services/profileService'

type ProfileData = {
    id: number
    name: string
    email: string
    profile_picture?: string | null
}

const API_BASE_URL = 'http://127.0.0.1:8000'

function Profile() {
    const [profile, setProfile] = useState<ProfileData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [isEditing, setIsEditing] = useState(false)
    const [editName, setEditName] = useState('')
    const [saving, setSaving] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')

    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState('')
    const [uploadingPicture, setUploadingPicture] = useState(false)
    const [removingPicture, setRemovingPicture] = useState(false)

    const fileInputRef = useRef<HTMLInputElement>(null)

    // Load profile
    useEffect(() => {
        async function loadProfile() {
            try {
                const data = await getMyProfile() as ProfileData

                setProfile(data)
                setEditName(data.name)
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Unable to load profile'
                )
            } finally {
                setLoading(false)
            }
        }

        loadProfile()
    }, [])

    // Clean up preview image URLs
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl)
            }
        }
    }, [previewUrl])

    // Update name
    async function handleSaveName() {
        const trimmedName = editName.trim()

        if (!trimmedName) {
            setError('Name cannot be empty')
            return
        }

        if (trimmedName.length < 2) {
            setError('Name must contain at least 2 characters')
            return
        }

        if (saving) return

        setSaving(true)
        setError('')
        setSuccessMessage('')

        try {
            const data = await updateMyProfile(trimmedName) as ProfileData

            setProfile(prev => prev ? { ...prev, ...data } : data)
            setEditName(data.name)
            setIsEditing(false)
            setSuccessMessage('Name updated successfully!')
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to update name'
            )
        } finally {
            setSaving(false)
        }
    }

    function handleCancelEdit() {
        setEditName(profile?.name || '')
        setIsEditing(false)
        setError('')
        setSuccessMessage('')
    }

    // Select picture
    function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0]

        if (!file) return

        setError('')
        setSuccessMessage('')

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ]

        if (!allowedTypes.includes(file.type)) {
            setError('Please choose a JPG, PNG, or WebP image.')
            event.target.value = ''
            return
        }

        if (file.size > 2 * 1024 * 1024) {
            setError('Image size must be less than 2 MB.')
            event.target.value = ''
            return
        }

        setSelectedFile(file)
        setPreviewUrl(URL.createObjectURL(file))
    }

    // Cancel picture selection
    function handleCancelPicture() {
        setSelectedFile(null)
        setPreviewUrl('')
        setError('')
        setSuccessMessage('')

        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    // Upload picture
    async function handleUploadPicture() {
        if (!selectedFile || uploadingPicture || removingPicture) return

        setUploadingPicture(true)
        setError('')
        setSuccessMessage('')

        try {
            const data = await uploadProfilePicture(selectedFile) as {
                profile_picture: string
            }

            setProfile(prev => prev ? {
                ...prev,
                profile_picture: data.profile_picture,
            } : prev)

            setSelectedFile(null)
            setPreviewUrl('')

            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }

            setSuccessMessage('Profile picture updated successfully!')
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to upload picture'
            )
        } finally {
            setUploadingPicture(false)
        }
    }

    // Remove picture
    async function handleRemovePicture() {
        if (!pictureUrl || removingPicture || uploadingPicture) return

        setRemovingPicture(true)
        setError('')
        setSuccessMessage('')

        try {
            await removeProfilePicture()

            setProfile(prev => prev ? {
                ...prev,
                profile_picture: null,
            } : prev)

            setSelectedFile(null)
            setPreviewUrl('')

            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }

            setSuccessMessage('Profile picture removed successfully!')
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to remove profile picture'
            )
        } finally {
            setRemovingPicture(false)
        }
    }

    // Generate initials
    const initials = profile?.name
        ? profile.name
            .split(' ')
            .filter(Boolean)
            .map(part => part[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
        : 'U'

    // Existing picture URL
    const pictureUrl = profile?.profile_picture
        ? `${API_BASE_URL}${profile.profile_picture}`
        : ''

    // Loading screen
    if (loading) {
        return (
            <div className="profile-loading">
                <Loader2 className="spin" size={24} />
                <p>Loading profile...</p>
            </div>
        )
    }

    // Error screen
    if (!profile) {
        return (
            <div className="profile-error">
                {error || 'Unable to load profile.'}
            </div>
        )
    }

    return (
        <div className="profile-page">
            <div className="profile-header-card">

                {/* Avatar and photo controls */}
                <div className="profile-avatar-section">
                    <div className="profile-avatar-wrapper">

                        {previewUrl ? (
                            <img
                                src={previewUrl}
                                alt="Profile preview"
                                className="profile-avatar-image"
                            />
                        ) : pictureUrl ? (
                            <img
                                src={pictureUrl}
                                alt="Profile"
                                className="profile-avatar-image"
                            />
                        ) : (
                            <div className="profile-avatar">
                                {initials}
                            </div>
                        )}

                        <button
                            className="profile-camera-button"
                            onClick={() => fileInputRef.current?.click()}
                            title="Change profile picture"
                            type="button"
                            disabled={uploadingPicture || removingPicture}
                        >
                            <Camera size={16} />
                        </button>
                    </div>

                    {/* Hidden file input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileChange}
                        hidden
                    />

                    <div className="profile-picture-actions">
                        <button
                            className="profile-picture-select-button"
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploadingPicture || removingPicture}
                        >
                            <Camera size={15} />
                            {pictureUrl ? 'Change Photo' : 'Upload Photo'}
                        </button>

                        <p className="profile-picture-hint">
                            JPG, PNG or WebP · Max 2 MB
                        </p>

                        {pictureUrl && !previewUrl && (
                            <button
                                type="button"
                                className="profile-remove-picture-button"
                                onClick={handleRemovePicture}
                                disabled={removingPicture || uploadingPicture}
                            >
                                {removingPicture ? (
                                    <>
                                        <Loader2 size={14} className="spin" />
                                        Removing...
                                    </>
                                ) : (
                                    'Remove Photo'
                                )}
                            </button>
                        )}
                    </div>
                </div>

                {/* Preview save/cancel */}
                {selectedFile && (
                    <div className="profile-preview-actions">
                        <span>Previewing new photo</span>

                        <button
                            type="button"
                            className="profile-upload-button"
                            onClick={handleUploadPicture}
                            disabled={uploadingPicture || removingPicture}
                        >
                            {uploadingPicture ? (
                                <>
                                    <Loader2 size={15} className="spin" />
                                    Uploading...
                                </>
                            ) : (
                                <>
                                    <Check size={15} />
                                    Save Photo
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            className="profile-cancel-picture-button"
                            onClick={handleCancelPicture}
                            disabled={uploadingPicture || removingPicture}
                        >
                            <X size={15} />
                            Cancel
                        </button>
                    </div>
                )}

                {/* Profile information */}
                <div className="profile-header-info">
                    <h2>{profile.name}</h2>
                    <p>{profile.email}</p>

                    <div className="profile-status">
                        <ShieldCheck size={15} />
                        Active Account
                    </div>
                </div>

                {/* Edit profile button */}
                <button
                    className="profile-edit-button"
                    type="button"
                    onClick={() => {
                        setEditName(profile.name)
                        setIsEditing(true)
                        setError('')
                        setSuccessMessage('')
                    }}
                    disabled={saving}
                >
                    <Pencil size={15} />
                    Edit Profile
                </button>
            </div>

            {/* Messages */}
            {error && (
                <div className="profile-message profile-error-message">
                    {error}
                </div>
            )}

            {successMessage && (
                <div className="profile-message profile-success-message">
                    {successMessage}
                </div>
            )}

            {/* Personal information */}
            <div className="profile-info-card">
                <h3>Personal Information</h3>

                {/* Name */}
                <div className="profile-info-row">
                    <div className="profile-info-icon">
                        <UserRound size={18} />
                    </div>

                    <div className="profile-info-content">
                        <label>Full Name</label>

                        {isEditing ? (
                            <input
                                type="text"
                                value={editName}
                                onChange={e => setEditName(e.target.value)}
                                maxLength={100}
                                className="profile-name-input"
                                disabled={saving}
                            />
                        ) : (
                            <p>{profile.name}</p>
                        )}
                    </div>
                </div>

                {/* Save / cancel name editing */}
                {isEditing && (
                    <div className="profile-edit-actions">
                        <button
                            className="profile-save-button"
                            type="button"
                            onClick={handleSaveName}
                            disabled={saving}
                        >
                            {saving ? (
                                <Loader2 size={15} className="spin" />
                            ) : (
                                <Check size={15} />
                            )}
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>

                        <button
                            className="profile-cancel-button"
                            type="button"
                            onClick={handleCancelEdit}
                            disabled={saving}
                        >
                            <X size={15} />
                            Cancel
                        </button>
                    </div>
                )}

                {/* Email */}
                <div className="profile-info-row">
                    <div className="profile-info-icon">
                        <Mail size={18} />
                    </div>

                    <div className="profile-info-content">
                        <label>Email Address</label>
                        <p>{profile.email}</p>
                    </div>
                </div>

                {/* Account ID */}
                <div className="profile-info-row">
                    <div className="profile-info-icon">
                        <ShieldCheck size={18} />
                    </div>

                    <div className="profile-info-content">
                        <label>Account ID</label>
                        <p>{profile.id}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile