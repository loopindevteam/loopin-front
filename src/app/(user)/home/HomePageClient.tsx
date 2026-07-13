"use client";



import { useWelcomeMessage } from "@/hooks/useWelcomeMessage";

import CardCuponContainer from "@/components/CardCuponContainer";

import FilterCategory from "@/components/FilterCategory";

import Hero from "@/components/Hero";

import MobileLayout from "@/components/layouts/MobileLayout";

import OffMainContainer from "@/components/OffMainContainer";

import ProductsContainer from "@/components/ProductsContainer";

import Section from "@/components/Section";

import { useRestauranteSeleccionadoStore } from "@/stores/useRestaurantSeleccionado";

import {
    InitialDataProvider,
    type InitialData,
} from "@/lib/client/InitialDataContext";

import type { HomePageData } from "@/lib/server/queries/home";



interface HomePageClientProps {

    initialData: HomePageData;

}



function HomePageContent() {

    useWelcomeMessage();



    const restauranteSeleccionado = useRestauranteSeleccionadoStore(

        (state) => state.restauranteSeleccionado

    );

    const neg_id = restauranteSeleccionado?.neg_id || 1;

    const suc_id = restauranteSeleccionado?.suc_id || 1;



    return (

        <>

            <Hero />



            <MobileLayout>

                <Section title="Tus cupones">

                    <CardCuponContainer />

                </Section>



                <Section title="Ofertas para vos!">

                    <OffMainContainer neg_id={neg_id} suc_id={suc_id} />

                </Section>



                <Section title="Encontrá lo que estas buscando">

                    <FilterCategory />

                </Section>



                <Section>

                    <ProductsContainer />

                </Section>

            </MobileLayout>

        </>

    );

}



export default function HomePageClient({ initialData }: HomePageClientProps) {

    const clientInitialData: InitialData = {

        sucursales: initialData.sucursales,

        sucursalesCliente: initialData.sucursalesCliente,

        tarjetas: initialData.tarjetas,

        codigosActivos: initialData.codigosActivos,

        productosGeneral: initialData.productos,

        rubros: initialData.rubros,

    };



    return (

        <InitialDataProvider value={clientInitialData}>

            <HomePageContent />

        </InitialDataProvider>

    );

}


