
              </button>

              {normalizeHomepageUrl(localActiveStation.homepage) && (
                <a
                  href={normalizeHomepageUrl(localActiveStation.homepage)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Site
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  if (audioRef.current) audioRef.current.pause();
                  setLocalIsPlaying(false);
                  setLocalActiveStation(null);
                }}
                className="p-1.5 text-gray-400 hover:text-white transition"
                aria-label="Fechar player"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;