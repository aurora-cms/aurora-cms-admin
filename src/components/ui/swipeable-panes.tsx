"use client";

import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SwipeablePanesProps {
  children: ReactNode[];
  initialPane?: number;
  className?: string;
  onPaneChange?: (index: number) => void;
}

export function SwipeablePanes({
  children,
  initialPane = 1, // Default to middle pane (index 1)
  className,
  onPaneChange,
}: SwipeablePanesProps) {
  const [activePane, setActivePane] = useState(initialPane);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [mouseStart, setMouseStart] = useState<number | null>(null);
  const [mouseEnd, setMouseEnd] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [lastPosition, setLastPosition] = useState(0);
  const [lastTime, setLastTime] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  // Constants for iOS-like behavior
  const minSwipeDistance = 50;
  const minVelocityToTrigger = 0.3; // Velocity threshold to trigger page change
  const resistanceFactor = 0.5; // Resistance when dragging beyond bounds
  const snapThreshold = 0.3; // Percentage of width to trigger page change
  const springStiffness = 0.08; // Spring stiffness for animations
  const springDamping = 0.9; // Spring damping for animations
  const velocityScale = 0.8; // Scale factor for velocity-based animations

  // Track the previous initialPane value
  const prevInitialPaneRef = useRef(initialPane);

  // Reset state when children change or initialPane changes
  useEffect(() => {
    // Check if we need to update the activePane
    if (activePane >= children.length || prevInitialPaneRef.current !== initialPane) {
      // Update the activePane without triggering onPaneChange
      setActivePane(Math.min(initialPane, children.length - 1));
      // Update the ref to the new initialPane value
      prevInitialPaneRef.current = initialPane;
    }
  }, [children.length, activePane, initialPane]);

  // Touch event handlers with velocity tracking
  const handleTouchStart = (e: React.TouchEvent) => {
    if (isAnimating) {
      cancelAnimation();
    }

    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
    setLastPosition(e.targetTouches[0].clientX);
    setLastTime(Date.now());
    setVelocity(0);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;

    const currentPosition = e.targetTouches[0].clientX;
    const currentTime = Date.now();

    // Calculate instantaneous velocity (pixels per millisecond)
    if (currentTime - lastTime > 0) {
      const instantVelocity = (currentPosition - lastPosition) / (currentTime - lastTime);
      // Smooth velocity using exponential moving average
      setVelocity(prev => prev * 0.7 + instantVelocity * 0.3);
    }

    setLastPosition(currentPosition);
    setLastTime(currentTime);
    setTouchEnd(currentPosition);

    // Calculate drag offset with resistance at boundaries
    const rawOffset = (currentPosition - touchStart) / (containerRef.current?.clientWidth || 1);
    let adjustedOffset = rawOffset;

    // Apply resistance when dragging beyond the first or last pane
    if ((activePane === 0 && rawOffset > 0) || 
        (activePane === children.length - 1 && rawOffset < 0)) {
      adjustedOffset = rawOffset * resistanceFactor;
    }

    setDragOffset(adjustedOffset);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) {
      setIsDragging(false);
      return;
    }

    const containerWidth = containerRef.current?.clientWidth || 1;
    const distance = touchStart - touchEnd;
    const percentMoved = Math.abs(distance / containerWidth);
    const velocityAbs = Math.abs(velocity * 1000); // Convert to pixels per second

    // Determine if we should change pane based on distance or velocity
    const shouldChangePaneByDistance = percentMoved > snapThreshold;
    const shouldChangePaneByVelocity = velocityAbs > minVelocityToTrigger * containerWidth;
    const direction = distance > 0 ? 1 : -1;

    if ((shouldChangePaneByDistance || shouldChangePaneByVelocity) && 
        ((direction > 0 && activePane < children.length - 1) || 
         (direction < 0 && activePane > 0))) {
      // Animate to next/previous pane with momentum
      animateToPane(activePane + direction, true);
    } else {
      // Spring back to current pane
      animateToPane(activePane, false);
    }

    setIsDragging(false);
  };

  // Mouse event handlers with velocity tracking
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isAnimating) {
      cancelAnimation();
    }

    // Don't set isDragging to true immediately
    // We'll set it to true in handleMouseMove if the mouse moves enough
    setIsDragging(false);
    setMouseEnd(null);
    setMouseStart(e.clientX);
    setLastPosition(e.clientX);
    setLastTime(Date.now());
    setVelocity(0);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!mouseStart) return;

    const currentPosition = e.clientX;
    const currentTime = Date.now();

    // Check if we should start dragging (if not already dragging)
    if (!isDragging) {
      // Calculate distance moved
      const distanceMoved = Math.abs(currentPosition - mouseStart);

      // Only start dragging if moved more than the threshold (5px)
      if (distanceMoved > 5) {
        setIsDragging(true);
      } else {
        // Not enough movement to consider it a drag yet
        return;
      }
    }

    // Calculate instantaneous velocity
    if (currentTime - lastTime > 0) {
      const instantVelocity = (currentPosition - lastPosition) / (currentTime - lastTime);
      setVelocity(prev => prev * 0.7 + instantVelocity * 0.3);
    }

    setLastPosition(currentPosition);
    setLastTime(currentTime);
    setMouseEnd(currentPosition);

    // Calculate drag offset with resistance at boundaries
    const rawOffset = (currentPosition - mouseStart) / (containerRef.current?.clientWidth || 1);
    let adjustedOffset = rawOffset;

    // Apply resistance when dragging beyond the first or last pane
    if ((activePane === 0 && rawOffset > 0) || 
        (activePane === children.length - 1 && rawOffset < 0)) {
      adjustedOffset = rawOffset * resistanceFactor;
    }

    setDragOffset(adjustedOffset);
  };

  const handleMouseUp = () => {
    // Always reset isDragging state
    const wasDragging = isDragging;
    setIsDragging(false);

    // If we weren't dragging or don't have start/end positions, just return
    // This allows click events to propagate normally
    if (!wasDragging || !mouseStart || !mouseEnd) {
      // Reset mouseStart to prevent issues with subsequent clicks
      setMouseStart(null);
      return;
    }

    const containerWidth = containerRef.current?.clientWidth || 1;
    const distance = mouseStart - mouseEnd;
    const percentMoved = Math.abs(distance / containerWidth);
    const velocityAbs = Math.abs(velocity * 1000); // Convert to pixels per second

    // Determine if we should change pane based on distance or velocity
    const shouldChangePaneByDistance = percentMoved > snapThreshold;
    const shouldChangePaneByVelocity = velocityAbs > minVelocityToTrigger * containerWidth;
    const direction = distance > 0 ? 1 : -1;

    if ((shouldChangePaneByDistance || shouldChangePaneByVelocity) && 
        ((direction > 0 && activePane < children.length - 1) || 
         (direction < 0 && activePane > 0))) {
      // Animate to next/previous pane with momentum
      animateToPane(activePane + direction, true);
    } else {
      // Spring back to current pane
      animateToPane(activePane, false);
    }
  };

  // Animation functions
  const cancelAnimation = () => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    setIsAnimating(false);
  };

  const animateToPane = (targetPane: number, useVelocity: boolean) => {
    setIsAnimating(true);

    // Store the starting position and target position
    const startOffset = dragOffset;
    const targetOffset = 0;
    const startPane = activePane;

    // Mark this as a user interaction
    userInteractionRef.current = true;

    // Set the active pane immediately for proper calculation
    setActivePane(targetPane);

    // Calculate initial velocity for the animation
    let initialVelocity = useVelocity ? velocity * velocityScale : 0;

    // Animation variables
    let currentOffset = startOffset;
    let currentVelocity = initialVelocity;
    let lastTimestamp = performance.now();

    // Spring animation function
    const animateSpring = (timestamp: number) => {
      const elapsed = timestamp - lastTimestamp;
      lastTimestamp = timestamp;

      // Calculate spring force
      const displacement = currentOffset - targetOffset;
      const springForce = -springStiffness * displacement;

      // Update velocity and position
      currentVelocity = currentVelocity * springDamping + springForce * (elapsed / 16);
      currentOffset = currentOffset + currentVelocity * (elapsed / 16);

      // Update the drag offset for rendering
      setDragOffset(currentOffset);

      // Check if animation is complete
      if (Math.abs(displacement) < 0.001 && Math.abs(currentVelocity) < 0.001) {
        setDragOffset(0);
        setIsAnimating(false);
        setMouseStart(null); // Reset mouseStart to prevent stuck dragging state
        animationRef.current = null;
        return;
      }

      // Continue animation
      animationRef.current = requestAnimationFrame(animateSpring);
    };

    // Start the animation
    animationRef.current = requestAnimationFrame(animateSpring);
  };

  // Add and remove document-level event listeners for mouse events
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      // Call handleMouseUp to handle the drag end logic
      handleMouseUp();

      // Ensure mouseStart is reset even if handleMouseUp doesn't do it
      // This is crucial for preventing "stuck" dragging state
      setMouseStart(null);
    };

    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!mouseStart) return;

      const currentPosition = e.clientX;
      const currentTime = Date.now();

      // Check if we should start dragging (if not already dragging)
      if (!isDragging) {
        // Calculate distance moved
        const distanceMoved = Math.abs(currentPosition - mouseStart);

        // Only start dragging if moved more than the threshold (5px)
        if (distanceMoved > 5) {
          setIsDragging(true);
        } else {
          // Not enough movement to consider it a drag yet
          return;
        }
      }

      // Calculate instantaneous velocity
      if (currentTime - lastTime > 0) {
        const instantVelocity = (currentPosition - lastPosition) / (currentTime - lastTime);
        setVelocity(prev => prev * 0.7 + instantVelocity * 0.3);
      }

      setLastPosition(currentPosition);
      setLastTime(currentTime);
      setMouseEnd(currentPosition);

      // Calculate drag offset with resistance at boundaries
      const rawOffset = (currentPosition - mouseStart!) / (containerRef.current?.clientWidth || 1);
      let adjustedOffset = rawOffset;

      // Apply resistance when dragging beyond the first or last pane
      if ((activePane === 0 && rawOffset > 0) || 
          (activePane === children.length - 1 && rawOffset < 0)) {
        adjustedOffset = rawOffset * resistanceFactor;
      }

      setDragOffset(adjustedOffset);
    };

    document.addEventListener('mouseup', handleGlobalMouseUp);
    document.addEventListener('mousemove', handleGlobalMouseMove);

    return () => {
      document.removeEventListener('mouseup', handleGlobalMouseUp);
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      cancelAnimation();
    };
  }, [isDragging, mouseStart, activePane, children.length, lastTime, lastPosition, velocity, dragOffset, containerRef]);

  // Track whether activePane was changed by user interaction or prop change
  const userInteractionRef = useRef(false);

  // Call onPaneChange only when activePane changes due to user interaction
  useEffect(() => {
    if (onPaneChange && userInteractionRef.current) {
      onPaneChange(activePane);
      // Reset the flag after calling onPaneChange
      userInteractionRef.current = false;
    }
  }, [activePane, onPaneChange]);

  // Clean up animations on unmount
  useEffect(() => {
    return () => {
      cancelAnimation();
    };
  }, []);

  // Calculate transform based on current state
  const getTransform = () => {
    // When dragging or animating, apply the drag offset
    if (isDragging || isAnimating) {
      const offsetPixels = dragOffset * (containerRef.current?.clientWidth || 0);
      return `translateX(calc(-${activePane * 100}% + ${offsetPixels}px))`;
    }
    // Otherwise, just show the active pane
    return `translateX(-${activePane * 100}%)`;
  };

  return (
    <div className={cn("relative overflow-hidden w-full h-full select-none", className)}>
      <div 
        ref={containerRef}
        className={cn(
          "flex h-full",
          !isDragging && !isAnimating ? "transition-transform duration-300 ease-out" : "transition-none"
        )}
        style={{ 
          transform: getTransform(),
          cursor: isDragging ? 'grabbing' : 'grab'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        // We don't need onMouseUp here as it's handled by the document-level listener
      >
        {children.map((child, index) => (
          <div 
            key={index} 
            className={cn(
              "flex-shrink-0 w-full h-full select-none",
              // Add subtle scaling effect to adjacent panes for iOS-like feel
              activePane === index ? "scale-100" : "scale-95"
            )}
            style={{
              transition: "transform 0.3s ease-out",
              // Show a bit of the adjacent panes (peek effect)
              opacity: isDragging || isAnimating 
                ? 1 // Show all panes during interaction
                : activePane === index 
                  ? 1 // Current pane fully visible
                  : 0.7 // Adjacent panes slightly dimmed
            }}
          >
            {child}
          </div>
        ))}
      </div>

      {/* Pane indicators */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
        {children.map((_, index) => (
          <button
            key={index}
            className={cn(
              "w-2 h-2 rounded-full transition-all",
              activePane === index 
                ? "bg-accent w-4"
                : "bg-gray-300 dark:bg-gray-300"
            )}
            onClick={() => {
              // Cancel any ongoing animation
              if (isAnimating) {
                cancelAnimation();
              }
              // Animate to the selected pane
              animateToPane(index, false);
            }}
            aria-label={`Go to pane ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export default SwipeablePanes;
