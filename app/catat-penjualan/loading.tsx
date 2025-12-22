// @/app/catat-pembelian/loading.tsx
import Sidebar from "@/components/Sidebar";

export default function Loading() {
    return (
        <div className="flex">
            <Sidebar />
            <div className="flex-1 lg:ml-64 p-4 lg:p-8">
                {/* Header Skeleton */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <div className="h-9 w-48 bg-gray-200 rounded-lg animate-pulse mb-2"></div>
                        <div className="h-4 w-80 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                    <div className="h-10 w-48 bg-gray-200 rounded-full animate-pulse"></div>
                </div>

                {/* Stats Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white p-5 rounded-3xl">
                            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-3"></div>
                            <div className="h-8 w-24 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    ))}
                </div>

                {/* Purchases Grid Skeleton */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div
                            key={i}
                            className="bg-background border border-black/10 rounded-4xl p-6"
                        >
                            {/* Header */}
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-start gap-3 flex-1">
                                    <div className="p-2 bg-gray-200 rounded-lg w-10 h-10 animate-pulse"></div>
                                    <div className="flex-1">
                                        <div className="h-6 w-3/4 bg-gray-200 rounded animate-pulse mb-2"></div>
                                        <div className="h-5 w-20 bg-gray-200 rounded-full animate-pulse"></div>
                                    </div>
                                </div>
                            </div>

                            {/* Supplier Info */}
                            <div className="bg-gray-50 p-3 rounded-2xl mb-4">
                                <div className="h-4 w-16 bg-gray-200 rounded animate-pulse mb-2"></div>
                                <div className="h-5 w-40 bg-gray-200 rounded animate-pulse mb-2"></div>
                                <div className="h-3 w-32 bg-gray-200 rounded animate-pulse"></div>
                            </div>

                            {/* Purchase Details */}
                            <div className="space-y-3 mb-4">
                                <div className="flex justify-between items-center">
                                    <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                                    <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                                    <div className="h-4 w-28 bg-gray-200 rounded animate-pulse"></div>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                                    <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                                    <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
                                </div>
                            </div>

                            {/* Date */}
                            <div className="h-3 w-28 bg-gray-200 rounded animate-pulse mb-4"></div>

                            {/* Actions */}
                            <div className="pt-4 border-t border-gray-200 flex gap-2">
                                <div className="flex-1 h-10 bg-gray-200 rounded-full animate-pulse"></div>
                                <div className="flex-1 h-10 bg-gray-200 rounded-full animate-pulse"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
