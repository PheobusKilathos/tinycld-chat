import { useEffect, useState } from 'react'
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useThemeColor } from '@tinycld/core/lib/use-app-theme'
import { Popover } from '@tinycld/core/ui/popover'

const GIPHY_API_KEY = process.env.EXPO_PUBLIC_GIPHY_API_KEY || 'Gc71314X4mrc'

interface GifItem {
    id: string
    title: string
    previewUrl: string
    originalUrl: string
}

async function fetchGifs(query: string): Promise<GifItem[]> {
    const trimmed = query.trim()
    const endpoint = trimmed
        ? `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(GIPHY_API_KEY)}&q=${encodeURIComponent(trimmed)}&limit=18&rating=pg-13`
        : `https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(GIPHY_API_KEY)}&limit=18&rating=pg-13`

    const res = await fetch(endpoint)
    if (!res.ok) {
        throw new Error(`GIPHY request failed (${res.status})`)
    }
    const json = (await res.json()) as {
        data?: Array<{
            id: string
            title?: string
            images?: {
                fixed_width_small?: { url?: string }
                fixed_width?: { url?: string }
                downsized?: { url?: string }
                original?: { url?: string }
            }
        }>
    }

    return (json.data ?? [])
        .map(item => {
            const previewUrl =
                item.images?.fixed_width_small?.url ||
                item.images?.fixed_width?.url ||
                item.images?.downsized?.url ||
                ''
            const originalUrl =
                item.images?.downsized?.url ||
                item.images?.fixed_width?.url ||
                item.images?.original?.url ||
                ''
            if (!previewUrl || !originalUrl) return null
            return {
                id: item.id,
                title: item.title || 'GIF',
                previewUrl,
                originalUrl,
            }
        })
        .filter((g): g is GifItem => g !== null)
}

export function GifPicker({
    onSelectGif,
    disabled = false,
}: {
    onSelectGif: (gifUrl: string) => void
    disabled?: boolean
}) {
    const [isOpen, setIsOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [gifs, setGifs] = useState<GifItem[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fg = useThemeColor('foreground')
    const muted = useThemeColor('muted-foreground')

    useEffect(() => {
        if (!isOpen) return
        let cancelled = false
        const timer = setTimeout(() => {
            setIsLoading(true)
            setError(null)
            fetchGifs(query)
                .then(results => {
                    if (!cancelled) setGifs(results)
                })
                .catch(err => {
                    if (!cancelled) {
                        setError(err instanceof Error ? err.message : 'Failed to load GIFs.')
                    }
                })
                .finally(() => {
                    if (!cancelled) setIsLoading(false)
                })
        }, 250)

        return () => {
            cancelled = true
            clearTimeout(timer)
        }
    }, [isOpen, query])

    return (
        <Popover
            isOpen={isOpen}
            onOpenChange={setIsOpen}
            placement="top-start"
            width={340}
            title="Search GIPHY"
            trigger={
                <Pressable
                    disabled={disabled}
                    accessibilityLabel="Insert GIF"
                    className="px-2.5 py-2 border border-border rounded justify-center items-center"
                >
                    <Text style={{ color: fg, fontSize: 12, fontWeight: '700' }}>GIF</Text>
                </Pressable>
            }
        >
            <View className="p-3 gap-3" style={{ maxHeight: 380 }}>
                <TextInput
                    placeholder="Search GIFs..."
                    placeholderTextColor={muted}
                    value={query}
                    onChangeText={setQuery}
                    style={{ color: fg }}
                    className="border border-border rounded px-3 py-1.5 text-sm"
                />

                {error ? <Text className="text-destructive text-xs">{error}</Text> : null}

                <ScrollView contentContainerStyle={{ gap: 8 }}>
                    {isLoading ? (
                        <Text style={{ color: muted, fontSize: 12 }}>Loading GIFs...</Text>
                    ) : gifs.length === 0 ? (
                        <Text style={{ color: muted, fontSize: 12 }}>No GIFs found.</Text>
                    ) : (
                        <View className="flex-row flex-wrap gap-2">
                            {gifs.map(gif => (
                                <Pressable
                                    key={gif.id}
                                    onPress={() => {
                                        onSelectGif(gif.originalUrl)
                                        setIsOpen(false)
                                    }}
                                    style={{ width: 146, height: 96 }}
                                    className="rounded overflow-hidden border border-border"
                                >
                                    <Image
                                        source={{ uri: gif.previewUrl }}
                                        accessibilityLabel={gif.title}
                                        style={{ width: '100%', height: '100%' }}
                                        resizeMode="cover"
                                    />
                                </Pressable>
                            ))}
                        </View>
                    )}
                </ScrollView>

                <Text style={{ color: muted, fontSize: 10 }}>Powered by GIPHY</Text>
            </View>
        </Popover>
    )
}
