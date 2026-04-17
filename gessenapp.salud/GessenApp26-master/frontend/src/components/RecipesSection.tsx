import { useState, useMemo, useEffect, useCallback } from 'react';
import { RecipeCard, type Recipe } from './RecipeCard';
import { MoreRecipesCard } from './MoreRecipesCard';
import { RecipeModal } from './RecipeModal';
import { Button } from './ui/button';
import { Search, Sparkles, Activity, Star, Heart, Trash2, Utensils, Zap, ChefHat, ShoppingBag, Lightbulb, ChevronLeft, ChevronRight, Scan } from 'lucide-react';
import { Input } from './ui/input';
import { LoginModal } from './LoginModal';
import { RegisterModal } from './RegisterModal';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { SmartSearchTab } from './SmartSearchTab';
import { InventoryTab } from './InventoryTab';
import { DailyRecommendationsTab } from './DailyRecommendationsTab';
import { ConsumptionTab, type Consumption } from './ConsumptionTab';
import { PlateAnalysisTab } from './PlateAnalysisTab';
import { toast } from "sonner"
import { motion, AnimatePresence } from 'motion/react';
import { obtenerPlatillos } from '../services/api';

const flavors = ['Todas', 'Dulce', 'Salado', 'Neutro'];
const categories = ['Todas', 'Desayuno', 'Almuerzo', 'Cena', 'Merienda', 'Snack'];
const preferences = ['Todas', 'Vegetariano', 'Con carne', 'Ligero', 'Tradicional'];


interface RecipesSectionProps {
  isLoggedIn: boolean;
  user: any;
  onLoginSuccess: (userData: any) => void;
}

export function RecipesSection({ isLoggedIn, user, onLoginSuccess }: RecipesSectionProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(true);
  const [errorRecipes, setErrorRecipes] = useState<string | null>(null);

  //const region = useMemo(() => user?.region || null, [user?.region]);

  const [selectedFlavor, setSelectedFlavor] = useState('Todas');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [selectedPreference, setSelectedPreference] = useState('Todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [forgotPasswordModalOpen, setForgotPasswordModalOpen] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showTopRatedOnly, setShowTopRatedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeSmartTab, setActiveSmartTab] = useState<string | null>(null);
  const [smartSearchFilteredRecipes, setSmartSearchFilteredRecipes] = useState<Recipe[]>([]);
  const [consumptions, setConsumptions] = useState<Consumption[]>([]);
  const [showPlateAnalysis, setShowPlateAnalysis] = useState(false);

  const recipesPerPage = 15;
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  // Cargar platillos desde la BD
  useEffect(() => {
    const loadPlatillos = async () => {
      try {
        setIsLoadingRecipes(true);
        const data = await obtenerPlatillos();

        // Transformar datos de BD al formato que espera RecipeCard
        const formattedRecipes: Recipe[] = data.map((p: any) => ({
          id: p.id.toString(),
          title: p.title,
          description: p.description || '',
          image: p.image || 'https://via.placeholder.com/400x300?text=Sin+Imagen',
          prepTime: p.prepTime,
          servings: Number(p.servings) || 2,
          category: p.category || 'Almuerzo',
          flavor: p.flavor || 'Salado',
          preference: p.preference || 'Ligero',
          glycemicIndex: p.glycemicIndex,
          calories: p.calories || '0 kcal',
          carbs: p.carbs || '0g',
          protein: p.protein || '0g',
          fiber: p.fiber || '0g',
          fats: p.fats || '0g',
          sugars: p.sugars || '0g',
          sodium: p.sodium || '0mg',
          caloricLevel: p.caloricLevel || 'Medio',
          glycemicLoad: p.glycemicLoad || '0',
          macroDistribution: p.macroDistribution || { carbs: 50, protein: 25, fat: 25 },
          ingredients: p.ingredients || [],
          instructions: [],
          rating: 4.5,
          isFavorite: false
        }));

        setRecipes(formattedRecipes);
      } catch (error) {
        console.error("Error cargando platillos:", error);
        setErrorRecipes("No se pudieron cargar las recetas. Inténtalo más tarde.");
        toast.error("Error al cargar las recetas");
      } finally {
        setIsLoadingRecipes(false);
      }
    };

    loadPlatillos();
  }, []);

  const handleFavoriteToggle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      setLoginModalOpen(true);
      return;
    }
    setFavoriteIds(prev =>
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
    toast.success("favorito actualizado");
  };

  const handleRecipeClick = (recipe: Recipe) => {
    if (isLoggedIn) {
      setSelectedRecipe(recipe);
      setRecipeModalOpen(true);
    } else {
      setLoginModalOpen(true);
    }
  };

  const handleAddConsumption = (consumption: Omit<Consumption, 'id'>) => {
    const newConsumption: Consumption = {
      ...consumption,
      id: Date.now().toString()
    };
    setConsumptions(prev => [...prev, newConsumption]);
  };

  const resetFilters = () => {
    setSelectedFlavor('Todas');
    setSelectedCategory('Todas');
    setSelectedPreference('Todas');
    setShowFavoritesOnly(false);
    setShowTopRatedOnly(false);
    setSearchTerm('');
    setCurrentPage(1);
  };

  const filteredRecipes = useMemo(() => {
    if ((activeSmartTab === 'smart-search' || activeSmartTab === 'inventory') && smartSearchFilteredRecipes.length > 0) {
      return smartSearchFilteredRecipes.map(r => ({
        ...r,
        isFavorite: favoriteIds.includes(r.id)
      }));
    }

    let result = recipes.map(r => ({
      ...r,
      isFavorite: favoriteIds.includes(r.id)
    }));

    if (searchTerm) {
      result = result.filter(recipe =>
        recipe.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recipe.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (showFavoritesOnly) result = result.filter(r => r.isFavorite);
    if (showTopRatedOnly) result = result.filter(r => (r.rating || 0) >= 4.5);

    if (selectedFlavor !== 'Todas') result = result.filter(r => r.flavor === selectedFlavor);
    if (selectedCategory !== 'Todas') result = result.filter(r => r.category === selectedCategory);
    if (selectedPreference !== 'Todas') result = result.filter(r => r.preference === selectedPreference);

    return result;
  }, [recipes, searchTerm, favoriteIds, showFavoritesOnly, showTopRatedOnly, selectedFlavor, selectedCategory, selectedPreference, activeSmartTab, smartSearchFilteredRecipes]);

  const totalPages = Math.ceil(filteredRecipes.length / recipesPerPage);

  const displayedRecipes = useMemo(() => {
    if (!isLoggedIn) return filteredRecipes.slice(0, 11);
    const startIndex = (currentPage - 1) * recipesPerPage;
    return filteredRecipes.slice(startIndex, startIndex + recipesPerPage);
  }, [filteredRecipes, currentPage, isLoggedIn]);

  const hasActiveFilters = selectedFlavor !== 'Todas' || selectedCategory !== 'Todas' || selectedPreference !== 'Todas' || showFavoritesOnly || showTopRatedOnly || searchTerm !== '';

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedFlavor, selectedCategory, selectedPreference, searchTerm, showFavoritesOnly, showTopRatedOnly]);

  const smartTabs = [
    { id: 'smart-search', label: 'Búsqueda Inteligente', icon: Sparkles, color: 'text-green-600', bg: 'bg-green-50' },
    { id: 'inventory', label: 'Con lo que tengas a mano', icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'daily', label: 'Recomendaciones del día', icon: Lightbulb, color: 'text-orange-600', bg: 'bg-orange-50' },
    { id: 'consumption', label: 'Tus Consumos', icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'plate-analysis', label: 'Análisis de Plato', icon: Scan, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  ];

  const handleSmartTabClick = (id: string) => {
    if (activeSmartTab === id) {
      setActiveSmartTab(null);
      // Limpiar filtros de SmartSearch al cerrar
      if (id === 'smart-search') {
        setSmartSearchFilteredRecipes([]);
      }
    } else {
      setActiveSmartTab(id);
      // Solo mostrar toast para tabs que no sean smart-search
      if (id !== 'smart-search') {
        toast.info(`Abriendo ${smartTabs.find(t => t.id === id)?.label}...`, {
          description: "Esta funcionalidad está siendo optimizada para tus datos de salud."
        });
      }
    }
  };

  const handleSwitchToRegister = () => {
    setLoginModalOpen(false);
    setRegisterModalOpen(true);
  };

  const handleSwitchToLogin = () => {
    setRegisterModalOpen(false);
    setLoginModalOpen(true);
  };

  const handleSwitchToForgotPassword = () => {
    setLoginModalOpen(false);
    setForgotPasswordModalOpen(true);
  };

  const handleBackToLogin = () => {
    setForgotPasswordModalOpen(false);
    setLoginModalOpen(true);
  };

  return (
    <section id="recetas" className="py-16 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* loading state */}
        {isLoadingRecipes && (
          <div className="text-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500">Cargando recetas desde la base de datos...</p>
          </div>
        )}

        {/* Error State */}
        {errorRecipes && !isLoadingRecipes && (
          <div className="text-center py-20 text-red-500">
            {errorRecipes}
            <Button onClick={() => window.location.reload()} className="mt-4">
              Reintentar
            </Button>
          </div>
        )}

        {/*CONTENIDO principal*/}
        {!isLoadingRecipes && !errorRecipes && (
          <>
            {isLoggedIn && user && (
              <>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-10"
                >
                  <button
                    onClick={() => setShowPlateAnalysis(!showPlateAnalysis)}
                    className="w-full relative group overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-700 p-8 shadow-2xl hover:shadow-purple-300/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-white/20 transition-colors"></div>
                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl -ml-20 -mb-20"></div>

                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="relative">
                          <div className="absolute inset-0 bg-white/30 rounded-2xl blur-xl animate-pulse"></div>
                          <div className="relative p-4 bg-white/20 backdrop-blur-sm rounded-2xl border-2 border-white/40">
                            <Scan className="w-10 h-10 text-white" />
                          </div>
                        </div>
                        <div className="text-left">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-2xl md:text-3xl font-black text-white">
                              Analizar Plato con IA
                            </h3>
                            <span className="px-3 py-1 bg-white/30 backdrop-blur-sm rounded-full text-xs font-black text-white border border-white/40 animate-pulse">
                              NUEVO
                            </span>
                          </div>
                          <p className="text-purple-100 text-base md:text-lg">
                            Sube una foto de tu comida y obtén análisis nutricional instantáneo
                          </p>
                        </div>
                      </div>
                      <div className="hidden md:flex flex-col items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/30">
                        <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
                        <span className="text-xs font-bold text-white">Tecnología IA</span>
                      </div>
                    </div>
                  </button>
                </motion.div>

                {/* Plate Analysis Section - Expandable */}
                <AnimatePresence>
                  {showPlateAnalysis && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -20 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                      className="mb-12"
                    >
                      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-3xl p-8 border-2 border-purple-200 shadow-lg">
                        <PlateAnalysisTab
                          user={user}
                          onAddToConsumptions={(consumption) => {
                            toast.success('Plato agregado a consumos', {
                              description: `${consumption.dishName} registrado en ${consumption.mealTime} a las ${consumption.time}`
                            });
                            // Aquí podrías guardar el consumo en estado local o base de datos
                            console.log('Consumo agregado:', consumption);
                            handleAddConsumption({
                              recipeName: consumption.dishName,
                              mealTime: consumption.mealTime,
                              time: consumption.time,
                              glycemicIndex: consumption.glycemicIndex,
                              carbs: consumption.carbs,
                              protein: consumption.protein,
                              fiber: consumption.fiber,
                              calories: consumption.calories
                            });
                          }}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}

            {/* Catalog Title for Non-Logged In Users */}
            {!isLoggedIn && (
              <div className="text-center mb-10">
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-3xl font-bold text-gray-900 mb-4"
                >
                  Nuestro Catálogo de Recetas
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  className="text-lg text-gray-600 max-w-2xl mx-auto mb-8"
                >
                  Filtra por sabor, preferencia o tipo de comida para encontrar tu plato ideal.
                </motion.p>
              </div>
            )}

            <AnimatePresence>
              {isLoggedIn && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center mb-10"
                >
                  <div className="inline-flex p-1.5 bg-gray-100 rounded-2xl border border-gray-200 shadow-inner max-w-full overflow-x-auto no-scrollbar">
                    {smartTabs.filter(tab => tab.id !== 'plate-analysis').map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => handleSmartTabClick(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeSmartTab === tab.id
                          ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5'
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                          }`}
                      >
                        <tab.icon className={`w-4 h-4 ${activeSmartTab === tab.id ? tab.color : 'text-gray-400'}`} />
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Active Tab Content Area (Simplified placeholder) */}
                  <AnimatePresence mode="wait">
                    {activeSmartTab && (
                      <motion.div
                        key={activeSmartTab}
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -10 }}
                        className="mt-4 p-6 bg-gray-50 rounded-3xl border border-gray-100 w-full max-w-3xl text-left shadow-sm"
                      >
                        {activeSmartTab === 'smart-search' ? (
                          <SmartSearchTab
                            user={user}
                            recipes={recipes}
                            onFilterChange={setSmartSearchFilteredRecipes}
                          />
                        ) : activeSmartTab === 'inventory' ? (
                          <InventoryTab
                            user={user}
                            recipes={recipes}
                            onFilterChange={setSmartSearchFilteredRecipes}
                          />
                        ) : activeSmartTab === 'daily' ? (
                          <DailyRecommendationsTab
                            user={user}
                            recipes={recipes}
                            onRecipeClick={handleRecipeClick}
                          />
                        ) : activeSmartTab === 'consumption' ? (
                          <ConsumptionTab
                            user={user}
                            recipes={recipes}
                            externalConsumptions={consumptions}
                            onConsumptionsChange={setConsumptions}
                          />
                        ) : (
                          <>
                            <div className="flex items-center gap-3 mb-2">
                              <div className={`p-2 rounded-lg ${smartTabs.find(t => t.id === activeSmartTab)?.bg}`}>
                                {activeSmartTab === 'consumption' && <Activity className="w-5 h-5 text-purple-600" />}
                              </div>
                              <h3 className="font-black text-gray-900">{smartTabs.find(t => t.id === activeSmartTab)?.label}</h3>
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed">
                              Estamos procesando tu perfil nutricional (Altura, Peso y Edad) para ofrecerte resultados 100% personalizados. Pronto podrás interactuar con esta herramienta avanzada.
                            </p>
                          </>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Improved Multi-Filter System */}
            {!activeSmartTab && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-gray-50 p-8 rounded-3xl border border-gray-100 mb-10 shadow-sm"
              >
                <div className="space-y-8">
                  {/* Search Bar */}
                  <div className="relative w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      placeholder="¿Qué te apetece hoy? Busca por ingrediente o nombre..."
                      className="pl-12 h-14 bg-white border-gray-200 focus:border-green-500 focus:ring-green-500 rounded-2xl text-base shadow-sm"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Sabor Filter */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                        <ChefHat className="w-3.5 h-3.5" />
                        <span>Sabores</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {flavors.map((f) => (
                          <button
                            key={f}
                            onClick={() => setSelectedFlavor(f)}
                            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${selectedFlavor === f
                              ? 'bg-blue-600 text-white shadow-md'
                              : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-400'
                              }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Tipo de Comida Filter */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                        <Utensils className="w-3.5 h-3.5" />
                        <span>Tipo de Comida</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((c) => (
                          <button
                            key={c}
                            onClick={() => setSelectedCategory(c)}
                            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${selectedCategory === c
                              ? 'bg-green-600 text-white shadow-md'
                              : 'bg-white text-gray-600 border border-gray-200 hover:border-green-400'
                              }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Preferencias Filter */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                        <Zap className="w-3.5 h-3.5" />
                        <span>Preferencias</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {preferences.map((p) => (
                          <button
                            key={p}
                            onClick={() => setSelectedPreference(p)}
                            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${selectedPreference === p
                              ? 'bg-orange-600 text-white shadow-md'
                              : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-400'
                              }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Special Filters Row */}
                  <div className="pt-6 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${showFavoritesOnly ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-white text-gray-400 border border-gray-200'
                          }`}
                      >
                        <Heart className={`w-4 h-4 ${showFavoritesOnly ? 'fill-current' : ''}`} />
                        Mis Favoritos
                      </button>
                      <button
                        onClick={() => setShowTopRatedOnly(!showTopRatedOnly)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${showTopRatedOnly ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' : 'bg-white text-gray-400 border border-gray-200'
                          }`}
                      >
                        <Star className={`w-4 h-4 ${showTopRatedOnly ? 'fill-current' : ''}`} />
                        Populares
                      </button>
                    </div>

                    {hasActiveFilters && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-gray-400 hover:text-red-500"
                        onClick={resetFilters}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Limpiar Filtros
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Recipe Grid */}
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence mode="popLayout">
                {displayedRecipes.map((recipe) => (
                  <motion.div
                    layout
                    key={recipe.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                  >
                    <RecipeCard
                      recipe={recipe}
                      onClick={() => handleRecipeClick(recipe)}
                      onFavoriteToggle={handleFavoriteToggle}
                    />
                  </motion.div>
                ))}

                {!isLoggedIn && (
                  <motion.div
                    layout
                    key="more-recipes-card"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <MoreRecipesCard
                      onClick={() => setLoginModalOpen(true)}
                      isLoggedIn={isLoggedIn}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Numerical Pagination for Logged In Users */}
            {isLoggedIn && totalPages > 1 && (
              <div className="mt-12 flex justify-center items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="rounded-xl border-gray-200 text-gray-600 hover:bg-green-50 hover:text-green-700 disabled:opacity-30"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-10 h-10 rounded-xl text-sm font-bold transition-all ${currentPage === i + 1
                        ? 'bg-green-600 text-white shadow-md'
                        : 'text-gray-500 hover:bg-white hover:text-green-600'
                        }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-xl border-gray-200 text-gray-600 hover:bg-green-50 hover:text-green-700 disabled:opacity-30"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {displayedRecipes.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 mt-8"
              >
                <div className="bg-white p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <Search className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-gray-500 font-medium">No encontramos recetas con esta combinación de filtros.</p>
                <Button
                  variant="link"
                  className="text-green-600 mt-2 font-semibold"
                  onClick={resetFilters}
                >
                  Ver todas las recetas
                </Button>
              </motion.div>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {selectedRecipe && recipeModalOpen && (
          <RecipeModal
            recipe={selectedRecipe}
            open={recipeModalOpen}
            onClose={() => setRecipeModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <LoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSwitchToRegister={handleSwitchToRegister}
        onSwitchToForgotPassword={handleSwitchToForgotPassword}
        onLoginSuccess={onLoginSuccess}
      />

      <RegisterModal
        open={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        onSwitchToLogin={() => {
          setRegisterModalOpen(false);
          setLoginModalOpen(true);
        }}
        onRegisterSuccess={onLoginSuccess}
      />

      <ForgotPasswordModal
        open={forgotPasswordModalOpen}
        onClose={() => setForgotPasswordModalOpen(false)}
        onBackToLogin={handleBackToLogin}
      />
    </section>
  );
}