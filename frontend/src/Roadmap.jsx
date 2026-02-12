import React, { useState } from 'react';
import './Roadmap.css';

const TreeNode = ({ node, level = 0 }) => {
    if (!node) return null;

    return (
        <div className="tree-node">
            <div className={`node-content level-${level}`}>
                {node.label}
            </div>
            {node.children && node.children.length > 0 && (
                <div className="node-children">
                    {node.children.map((child, index) => (
                        <div key={index} className="child-wrapper">
                            <TreeNode node={child} level={level + 1} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const Roadmap = ({ data }) => {
    const [zoomLevel, setZoomLevel] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });

    if (!data || !data.mind_map_tree) return null;

    const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.1, 2));
    const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.1, 0.5));
    const handleReset = () => {
        setZoomLevel(1);
        setPosition({ x: 0, y: 0 });
    };

    const handleMouseDown = (e) => {
        setIsDragging(true);
        setStartPos({ x: e.clientX - position.x, y: e.clientY - position.y });
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        setPosition({ x: e.clientX - startPos.x, y: e.clientY - startPos.y });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    return (
        <div className="roadmap-container">
            <h2>Career Mind Map: {data.career_goal}</h2>

            <div className="zoom-controls">
                <button onClick={handleZoomIn}>+</button>
                <button onClick={handleReset}>Reset</button>
                <button onClick={handleZoomOut}>-</button>
            </div>

            <div
                className="mind-map-viewport"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
            >
                <div
                    className="mind-map-wrapper"
                    style={{
                        transform: `translate(${position.x}px, ${position.y}px) scale(${zoomLevel})`,
                        transformOrigin: 'center top'
                    }}
                >
                    <TreeNode node={data.mind_map_tree} level={0} />
                </div>
            </div>
        </div>
    );
};

export default Roadmap;
