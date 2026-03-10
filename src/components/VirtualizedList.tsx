import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';

export interface SubRecord {
    id: string;
    name: string;
}

export interface RecordItem {
    id: number;
    title: string;
    subItems: SubRecord[];
}

interface VirtualizedListProps {
    data: RecordItem[];
    itemHeight?: number;
    subItemHeight?: number;
    visibleCount?: number;
}

export const VirtualizedList: React.FC<VirtualizedListProps> = ({
    data,
    itemHeight = 65,
    subItemHeight = 40,
    visibleCount = 10,
}) => {
    const [scrollTop, setScrollTop] = useState(0);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Derive expanded index instead of ID for faster O(1) math
    const expandedIndex = useMemo(
        () => (expandedId !== null ? data.findIndex((d) => d.id === expandedId) : -1),
        [expandedId, data]
    );

    const expandedSubItemsCount = useMemo(
        () => (expandedIndex !== -1 ? data[expandedIndex].subItems.length : 0),
        [expandedIndex, data]
    );

    const expandedSubItemsHeight = expandedSubItemsCount * subItemHeight;

    const totalHeight = data.length * itemHeight + expandedSubItemsHeight;

    // Calculate top offset for an item
    const getOffsetTop = useCallback(
        (index: number) => {
            let offset = index * itemHeight;
            if (expandedIndex !== -1 && index > expandedIndex) {
                offset += expandedSubItemsHeight;
            }
            return offset;
        },
        [itemHeight, expandedIndex, expandedSubItemsHeight]
    );

    const getItemHeight = useCallback(
        (index: number) => {
            if (index === expandedIndex) {
                return itemHeight + expandedSubItemsHeight;
            }
            return itemHeight;
        },
        [itemHeight, expandedIndex, expandedSubItemsHeight]
    );

    // Compute start index based on scroll position
    let startIndex = 0;
    if (expandedIndex !== -1) {
        const expTop = getOffsetTop(expandedIndex);
        const expBot = expTop + getItemHeight(expandedIndex);

        if (scrollTop < expTop) {
            startIndex = Math.floor(scrollTop / itemHeight);
        } else if (scrollTop >= expTop && scrollTop < expBot) {
            startIndex = expandedIndex;
        } else {
            startIndex = Math.floor((scrollTop - expandedSubItemsHeight) / itemHeight);
        }
    } else {
        startIndex = Math.floor(scrollTop / itemHeight);
    }

    // Calculate rendered range with overscan
    const overscan = 5;
    const safeStartIndex = Math.max(0, startIndex - overscan);

    const safeEndIndex = Math.min(data.length - 1, startIndex + visibleCount + overscan * 2);

    const visibleItems = [];
    for (let i = safeStartIndex; i <= safeEndIndex; i++) {
        visibleItems.push({
            item: data[i],
            index: i,
            offsetTop: getOffsetTop(i),
        });
    }

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        setScrollTop(e.currentTarget.scrollTop);
    };

    const toggleAccordion = (id: number) => {
        setExpandedId((prev) => (prev === id ? null : id));
    };

    // If container height is based on visible count of NORMAL items
    const containerHeight = visibleCount * itemHeight;

    return (
        <div
            ref={containerRef}
            className="virtual-list-container"
            onScroll={handleScroll}
            style={{ height: containerHeight }}
        >
            <div className="virtual-list-inner" style={{ height: totalHeight }}>
                {visibleItems.map(({ item, index, offsetTop }) => {
                    const isExpanded = item.id === expandedId;
                    return (
                        <div
                            key={item.id}
                            className="accordion-item"
                            style={{
                                top: offsetTop,
                                height: getItemHeight(index),
                            }}
                        >
                            <div
                                className={`accordion-header ${isExpanded ? 'active' : ''}`}
                                style={{ height: itemHeight - 8, marginBottom: 8 }} // 8px for gap, visual padding
                                onClick={() => toggleAccordion(item.id)}
                            >
                                <span className="accordion-title">{item.title}</span>
                                <span className="accordion-badge">{item.subItems.length} items</span>
                            </div>
                            <div
                                className="accordion-body"
                                style={{
                                    // The body needs exact calculated height when expanded for smooth transition
                                    height: isExpanded ? item.subItems.length * subItemHeight : 0,
                                    opacity: isExpanded ? 1 : 0,
                                    pointerEvents: isExpanded ? 'auto' : 'none',
                                }}
                            >
                                <div className="accordion-content">
                                    {item.subItems.map((sub) => (
                                        <div
                                            key={sub.id}
                                            className="sub-item"
                                            style={{ height: subItemHeight }}
                                        >
                                            {sub.name}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
